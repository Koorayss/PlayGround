-- Oyun mantığı: fırlatma, yükseltme, rebirth, pasif gelir, çevrimdışı kazanç, leaderstats.
-- Tüm hesaplar sunucuda yapılır; istemciden sadece "ne yapmak istiyorum" gelir.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Config = require(ReplicatedStorage.Shared.Config)
local Format = require(ReplicatedStorage.Shared.Format)
local Remotes = require(ReplicatedStorage.Shared.Remotes)
local DataService = require(script.Parent.DataService)
local Monetization = require(script.Parent.Monetization)

local GameService = {}

local lastLaunch = {} -- [player] = os.clock()
local pendingOffline = {} -- [player] = kazanılan para (ilk GetState'te gösterilir)
local rng = Random.new()

local function isBoosted(data): boolean
	return data.BoostUntil > os.time()
end

local function multipliers(player: Player, data)
	local double = Monetization.Owns(player, "DoubleCoins")
	local boosted = isBoosted(data)
	local heightMult = Config.HeightMultiplier(data.Upgrades, data.Rebirths)
	local coinMult = Config.CoinMultiplier(data.Upgrades, data.Rebirths, double, boosted)
	local income = Config.IncomePerSecond(data.Upgrades, data.Rebirths, double, boosted)
	return heightMult, coinMult, income
end

local function buildState(player: Player, data)
	local heightMult, coinMult, income = multipliers(player, data)
	return {
		Coins = data.Coins,
		Best = data.Best,
		Rebirths = data.Rebirths,
		Launches = data.Launches,
		MaxZone = data.MaxZone,
		Upgrades = table.clone(data.Upgrades),
		HeightMult = heightMult,
		CoinMult = coinMult,
		IncomePerSec = income,
		BoostLeft = math.max(0, data.BoostUntil - os.time()),
		Passes = {
			DoubleCoins = Monetization.Owns(player, "DoubleCoins"),
			AutoLaunch = Monetization.Owns(player, "AutoLaunch"),
		},
	}
end

local function updateLeaderstats(player: Player, data)
	local stats = player:FindFirstChild("leaderstats")
	if not stats then
		return
	end
	stats.Rekor.Value = Format.Meters(data.Best)
	stats.Para.Value = Format.Number(data.Coins)
end

local function push(player: Player)
	local data = DataService.Get(player)
	if not data then
		return
	end
	updateLeaderstats(player, data)
	Remotes.State:FireClient(player, buildState(player, data))
end

local function notify(player: Player, text: string)
	Remotes.Notify:FireClient(player, text)
end

-- ─────────────────────────────────────────────────────────── oyuncu giriş/çıkış
local function onPlayerAdded(player: Player)
	local stats = Instance.new("Folder")
	stats.Name = "leaderstats"
	local best = Instance.new("StringValue")
	best.Name = "Rekor"
	best.Parent = stats
	local coins = Instance.new("StringValue")
	coins.Name = "Para"
	coins.Parent = stats
	stats.Parent = player

	Monetization.LoadPasses(player)
	local data = DataService.Load(player)
	if not data then
		return
	end

	-- çevrimdışı kazanç
	if data.LastOnline > 0 then
		local _, _, income = multipliers(player, data)
		local seconds = math.clamp(os.time() - data.LastOnline, 0, Config.OfflineCapHours * 3600)
		local earned = income * seconds * Config.OfflineRate
		if earned >= 1 then
			data.Coins += earned
			pendingOffline[player] = earned
		end
	end
	updateLeaderstats(player, data)
end

local function onPlayerRemoving(player: Player)
	DataService.Release(player)
	Monetization.Release(player)
	lastLaunch[player] = nil
	pendingOffline[player] = nil
end

-- ─────────────────────────────────────────────────────────── istemci istekleri
Remotes.GetState.OnServerInvoke = function(player: Player)
	local data = DataService.WaitFor(player, 20)
	if not data then
		return nil
	end
	local state = buildState(player, data)
	state.OfflineEarned = pendingOffline[player]
	pendingOffline[player] = nil
	return state
end

Remotes.Launch.OnServerInvoke = function(player: Player)
	local data = DataService.Get(player)
	if not data then
		return nil
	end
	local now = os.clock()
	if lastLaunch[player] and now - lastLaunch[player] < Config.LaunchCooldown then
		return nil
	end
	lastLaunch[player] = now

	local heightMult, coinMult = multipliers(player, data)
	local luck = 1 + rng:NextNumber(-Config.HeightRandomness, Config.HeightRandomness)
	local height = Config.BaseHeight * heightMult * luck
	local zoneIndex, zone = Config.ZoneFor(height)
	local coins = height * Config.CoinsPerMeter * coinMult * zone.Bonus

	data.Coins += coins
	data.Launches += 1
	local newRecord = height > data.Best
	if newRecord then
		data.Best = height
	end
	local newZone = zoneIndex > data.MaxZone
	if newZone then
		data.MaxZone = zoneIndex
	end
	push(player)
	return {
		Height = height,
		Coins = coins,
		Zone = zoneIndex,
		NewRecord = newRecord,
		NewZone = newZone,
	}
end

-- amount: 1 ya da "max"
Remotes.BuyUpgrade.OnServerInvoke = function(player: Player, upgradeId, amount)
	local data = DataService.Get(player)
	local def = type(upgradeId) == "string" and Config.UpgradeById[upgradeId]
	if not data or not def then
		return false
	end
	local limit = if amount == "max" then 1000 else 1
	local bought = 0
	while bought < limit do
		local level = data.Upgrades[def.Id] or 0
		local cost = Config.UpgradeCost(def, level)
		if data.Coins < cost then
			break
		end
		data.Coins -= cost
		data.Upgrades[def.Id] = level + 1
		bought += 1
	end
	if bought > 0 then
		push(player)
	end
	return bought > 0
end

Remotes.Rebirth.OnServerInvoke = function(player: Player)
	local data = DataService.Get(player)
	if not data then
		return false
	end
	local cost = Config.RebirthCost(data.Rebirths)
	if data.Coins < cost then
		return false
	end
	data.Rebirths += 1
	data.Coins = 0
	for id in data.Upgrades do
		data.Upgrades[id] = 0
	end
	push(player)
	DataService.Save(player)
	notify(
		player,
		"⭐ Yeniden doğdun! Artık her şey " .. Format.Multiplier(Config.RebirthMultiplier(data.Rebirths))
	)
	return true
end

-- ─────────────────────────────────────────────────────────── Robux ürünleri
Monetization.OnPassChanged = function(player: Player)
	push(player)
	notify(player, "🎉 Satın aldığın için teşekkürler!")
end

Monetization.GrantProduct = function(player: Player, key: string, data): boolean
	if key == "CoinPack" then
		local heightMult, coinMult, income = multipliers(player, data)
		local amount = math.max(500, income * 900 + Config.EstimateLaunchCoins(heightMult, coinMult) * 25)
		data.Coins += amount
		push(player)
		notify(player, "🪙 +" .. Format.Number(amount) .. " para!")
		return true
	elseif key == "Boost" then
		data.BoostUntil = math.max(os.time(), data.BoostUntil) + Config.Products.Boost.Seconds
		push(player)
		notify(player, "⚡ 2x takviye aktif!")
		return true
	end
	return false
end

-- ─────────────────────────────────────────────────────────── başlat
function GameService.Start()
	Players.PlayerAdded:Connect(onPlayerAdded)
	Players.PlayerRemoving:Connect(onPlayerRemoving)
	for _, player in Players:GetPlayers() do
		task.spawn(onPlayerAdded, player)
	end

	-- pasif gelir: her saniye
	task.spawn(function()
		while true do
			task.wait(1)
			for _, player in Players:GetPlayers() do
				local data = DataService.Get(player)
				if data then
					local _, _, income = multipliers(player, data)
					if income > 0 then
						data.Coins += income
					end
					push(player)
				end
			end
		end
	end)
end

return GameService
