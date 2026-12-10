-- Oyuncu verisini DataStore'da tutar: yükleme, otomatik kayıt, çıkışta kayıt.
-- Studio'da test için: Game Settings > Security > "Enable Studio Access to API Services".
-- Yükleme başarısız olursa oyuncu geçici veriyle oynar ve KAYIT YAPILMAZ (eski veri ezilmesin diye).

local DataStoreService = game:GetService("DataStoreService")
local Players = game:GetService("Players")

local STORE_NAME = "HediyeFirlat_v1"
local AUTOSAVE_SECONDS = 90
local RETRIES = 3

local DataService = {}

local profiles = {} -- [player] = { Data = table, CanSave = bool }
local loadedSignal = Instance.new("BindableEvent")

local store
do
	local ok, result = pcall(function()
		return DataStoreService:GetDataStore(STORE_NAME)
	end)
	if ok then
		store = result
	else
		warn("[DataService] DataStore kullanılamıyor:", result)
	end
end

local function defaultData()
	return {
		Coins = 0,
		Best = 0,
		Rebirths = 0,
		Launches = 0,
		MaxZone = 1,
		Upgrades = { Power = 0, Glide = 0, Magnet = 0, Reindeer = 0 },
		LastOnline = 0,
		BoostUntil = 0,
		Receipts = {}, -- işlenmiş satın alma kimlikleri (son 50)
	}
end

-- Eksik alanları varsayılanla doldurur (yeni alan eklenince eski kayıtlar bozulmasın)
local function reconcile(data, template)
	for key, value in template do
		if data[key] == nil then
			data[key] = if type(value) == "table" then table.clone(value) else value
		elseif type(value) == "table" and type(data[key]) == "table" then
			reconcile(data[key], value)
		end
	end
	return data
end

local function keyFor(player: Player): string
	return "u_" .. player.UserId
end

local function withRetries(fn)
	local lastErr
	for attempt = 1, RETRIES do
		local ok, result = pcall(fn)
		if ok then
			return true, result
		end
		lastErr = result
		task.wait(attempt * 1.5)
	end
	return false, lastErr
end

-- Oturum kilidi: aynı oyuncunun verisi aynı anda iki sunucuda açık olmasın.
-- Kilidi tutan sunucu kayıt sırasında süreyi tazeler; LOCK_EXPIRE saniyedir tazelenmeyen kilit
-- (çöken sunucu) devralınabilir. Oyuncu sunucu değiştirince eski sunucu kilidi bırakana kadar bekleriz.
local LOCK_EXPIRE = AUTOSAVE_SECONDS * 3
local LOAD_ATTEMPTS = 8

local function lockIsOurs(lock): boolean
	return type(lock) == "table" and lock.JobId == game.JobId
end

local function lockIsActive(lock): boolean
	return type(lock) == "table" and lock.JobId ~= game.JobId and os.time() - (lock.Time or 0) < LOCK_EXPIRE
end

function DataService.Load(player: Player)
	local data, canSave = nil, false
	if store then
		for attempt = 1, LOAD_ATTEMPTS do
			local locked = false
			local ok, result = withRetries(function()
				return store:UpdateAsync(keyFor(player), function(stored)
					stored = type(stored) == "table" and stored or {}
					-- son denemede kilit hâlâ duruyorsa sunucu çökmüş sayılır ve kilit devralınır
					if lockIsActive(stored.SessionLock) and attempt < LOAD_ATTEMPTS then
						locked = true
						return nil -- yazma, sadece oku
					end
					locked = false
					stored.SessionLock = { JobId = game.JobId, Time = os.time() }
					return stored
				end)
			end)
			if not ok then
				warn("[DataService] Yüklenemedi:", player.Name, result)
				break
			end
			if not locked then
				data = result
				canSave = true
				break
			end
			if not player.Parent then
				return nil
			end
			task.wait(5) -- eski sunucunun kaydedip kilidi bırakmasını bekle
		end
	end
	data = reconcile(type(data) == "table" and data or {}, defaultData())
	if not player.Parent then
		-- oyuncu yükleme sırasında çıktı: kilidi bırak
		if canSave then
			pcall(function()
				store:UpdateAsync(keyFor(player), function(stored)
					if type(stored) == "table" and lockIsOurs(stored.SessionLock) then
						stored.SessionLock = nil
						return stored
					end
					return nil
				end)
			end)
		end
		return nil
	end
	profiles[player] = { Data = data, CanSave = canSave }
	loadedSignal:Fire(player)
	return data
end

function DataService.Get(player: Player)
	local profile = profiles[player]
	return profile and profile.Data
end

-- Verinin yüklenmesini bekler (en çok `timeout` saniye)
function DataService.WaitFor(player: Player, timeout: number?)
	local deadline = os.clock() + (timeout or 15)
	while not profiles[player] and player.Parent and os.clock() < deadline do
		task.wait(0.1)
	end
	return DataService.Get(player)
end

-- release = true: oyuncu çıkıyor, kilidi bırak
function DataService.Save(player: Player, release: boolean?)
	local profile = profiles[player]
	if not profile or not profile.CanSave or not store then
		return
	end
	profile.Data.LastOnline = os.time()
	local snapshot = table.clone(profile.Data)
	snapshot.SessionLock = if release then nil else { JobId = game.JobId, Time = os.time() }
	local lostLock = false
	local ok, err = withRetries(function()
		store:UpdateAsync(keyFor(player), function(stored)
			-- kilit başka sunucuya geçtiyse onun verisini ezme
			if type(stored) == "table" and stored.SessionLock and not lockIsOurs(stored.SessionLock) then
				lostLock = true
				return nil
			end
			return snapshot
		end)
	end)
	if lostLock then
		profile.CanSave = false
		warn("[DataService] Kilit başka sunucuda, kayıt durduruldu:", player.Name)
		if player.Parent then
			player:Kick("Hesabın başka bir sunucuda açıldı. Lütfen tekrar katıl.")
		end
	elseif not ok then
		warn("[DataService] Kaydedilemedi:", player.Name, err)
	end
end

function DataService.Release(player: Player)
	DataService.Save(player, true)
	profiles[player] = nil
end

DataService.Loaded = loadedSignal.Event

function DataService.Start()
	task.spawn(function()
		while true do
			task.wait(AUTOSAVE_SECONDS)
			for _, player in Players:GetPlayers() do
				task.spawn(DataService.Save, player)
			end
		end
	end)

	game:BindToClose(function()
		local pending = 0
		for _, player in Players:GetPlayers() do
			pending += 1
			task.spawn(function()
				DataService.Save(player, true)
				pending -= 1
			end)
		end
		local deadline = os.clock() + 25
		while pending > 0 and os.clock() < deadline do
			task.wait(0.1)
		end
	end)
end

return DataService
