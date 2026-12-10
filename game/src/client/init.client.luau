-- İstemci giriş noktası: arayüz + uçuş + sunucu iletişimi
local MarketplaceService = game:GetService("MarketplaceService")
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Config = require(ReplicatedStorage.Shared.Config)
local Format = require(ReplicatedStorage.Shared.Format)
local Remotes = require(ReplicatedStorage.Shared.Remotes)
local Hud = require(script.Hud)
local Flight = require(script.Flight)

local player = Players.LocalPlayer
local launching = false
local autoOn = false
local rebirthConfirmUntil = 0

local function launch()
	if launching then
		return
	end
	launching = true
	Hud.SetLaunching(true)
	local ok, result = pcall(function()
		return Remotes.Launch:InvokeServer()
	end)
	if ok and result then
		Flight.Play(result, function(altitude, zoneName)
			Hud.SetFlight(true, altitude, zoneName)
		end)
		Hud.SetFlight(false)
		Hud.RewardPopup("+" .. Format.Number(result.Coins) .. " 🪙")
		if result.NewZone then
			Hud.Toast(
				"🌟 YENİ BÖLGE: " .. Config.Zones[result.Zone].Name .. "!",
				Color3.fromRGB(140, 230, 255)
			)
		elseif result.NewRecord then
			Hud.Toast("🏆 Yeni rekor: " .. Format.Meters(result.Height), Color3.fromRGB(255, 220, 90))
		end
	else
		task.wait(0.5)
	end
	launching = false
	Hud.SetLaunching(false)
end

local function purchase(kind: string, key: string)
	local def = if kind == "Pass" then Config.GamePasses[key] else Config.Products[key]
	if def.Id == 0 then
		Hud.Toast("Bu ürün henüz ayarlanmadı (Config.luau)", Color3.fromRGB(255, 140, 140))
		return
	end
	if kind == "Pass" then
		local state = Hud.GetState()
		if state and state.Passes[key] then
			Hud.Toast("Buna zaten sahipsin ✅")
			return
		end
		MarketplaceService:PromptGamePassPurchase(player, def.Id)
	else
		MarketplaceService:PromptProductPurchase(player, def.Id)
	end
end

Hud.Init({
	Launch = launch,
	Buy = function(id, amount)
		local ok, bought = pcall(function()
			return Remotes.BuyUpgrade:InvokeServer(id, amount)
		end)
		if ok and not bought then
			Hud.Toast("Yeterli paran yok 🪙", Color3.fromRGB(255, 140, 140))
		end
	end,
	Rebirth = function()
		local state = Hud.GetState()
		if state and state.Coins < Config.RebirthCost(state.Rebirths) then
			Hud.Toast(
				"Yeniden doğmak için "
					.. Format.Number(Config.RebirthCost(state.Rebirths))
					.. " 🪙 gerekli"
			)
			return
		end
		-- yanlışlıkla basılmasın: 3 sn içinde ikinci kez basınca olur
		if os.clock() > rebirthConfirmUntil then
			rebirthConfirmUntil = os.clock() + 3
			Hud.Toast(
				"⚠️ Para ve yükseltmeler sıfırlanır. Onaylamak için tekrar bas!",
				Color3.fromRGB(255, 200, 120)
			)
			return
		end
		rebirthConfirmUntil = 0
		Remotes.Rebirth:InvokeServer()
	end,
	Purchase = purchase,
	ToggleAuto = function()
		local state = Hud.GetState()
		if not (state and state.Passes.AutoLaunch) then
			purchase("Pass", "AutoLaunch")
			return
		end
		autoOn = not autoOn
		Hud.SetAuto(autoOn)
	end,
})

Remotes.State.OnClientEvent:Connect(Hud.SetState)
Remotes.Notify.OnClientEvent:Connect(function(text)
	Hud.Toast(text)
end)

local initial = Remotes.GetState:InvokeServer()
Hud.SetState(initial)
if initial and initial.OfflineEarned then
	task.delay(1.5, function()
		Hud.Toast(
			"💤 Sen yokken " .. Format.Number(initial.OfflineEarned) .. " 🪙 kazandın!",
			Color3.fromRGB(255, 220, 90)
		)
	end)
end

-- otomatik fırlatma döngüsü
task.spawn(function()
	while true do
		task.wait(0.5)
		local state = Hud.GetState()
		if autoOn and state and state.Passes.AutoLaunch and not launching then
			launch()
		end
	end
end)
