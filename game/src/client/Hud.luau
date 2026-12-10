-- Ekran arayüzü (tamamı kodla kurulur, Studio'da elle UI çizmeye gerek yok).
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")

local Config = require(ReplicatedStorage.Shared.Config)
local Format = require(ReplicatedStorage.Shared.Format)

local Hud = {}

local player = Players.LocalPlayer
local FONT = Enum.Font.FredokaOne
local GOLD = Color3.fromRGB(255, 205, 60)
local GREEN = Color3.fromRGB(70, 200, 90)
local GREY = Color3.fromRGB(120, 125, 135)
local PURPLE = Color3.fromRGB(150, 80, 230)
local PANEL = Color3.fromRGB(25, 35, 60)

local state = nil
local displayedCoins = 0
local callbacks = {}
local ui = {}

-- ─────────────────────────────────────────────────────────── yardımcılar
local function make(className: string, props, children)
	local inst = Instance.new(className)
	for k, v in props do
		if k ~= "Parent" and k ~= "MaxText" then
			inst[k] = v
		end
	end
	for _, child in children or {} do
		child.Parent = inst
	end
	inst.Parent = props.Parent
	return inst
end

local function corner(radius: number)
	return make("UICorner", { CornerRadius = UDim.new(0, radius) })
end

local function stroke(thickness: number, color: Color3?)
	return make("UIStroke", {
		Thickness = thickness,
		Color = color or Color3.new(0, 0, 0),
		ApplyStrokeMode = Enum.ApplyStrokeMode.Contextual,
	})
end

local function label(props)
	props.BackgroundTransparency = 1
	props.Font = props.Font or FONT
	props.TextColor3 = props.TextColor3 or Color3.new(1, 1, 1)
	props.TextScaled = true
	return make(
		"TextLabel",
		props,
		{ stroke(2), make("UITextSizeConstraint", { MaxTextSize = props.MaxText or 40 }) }
	)
end

local function fadeStroke(inst: Instance, transparency: number, duration: number)
	local s = inst:FindFirstChildOfClass("UIStroke")
	if s then
		TweenService:Create(s, TweenInfo.new(duration), { Transparency = transparency }):Play()
	end
end

local function button(props, onClick)
	props.Font = FONT
	props.TextColor3 = Color3.new(1, 1, 1)
	props.TextScaled = true
	props.AutoButtonColor = true
	local b = make("TextButton", props, {
		corner(12),
		stroke(2.5),
		make("UITextSizeConstraint", { MaxTextSize = props.MaxText or 32 }),
		make("UIPadding", {
			PaddingLeft = UDim.new(0, 6),
			PaddingRight = UDim.new(0, 6),
			PaddingTop = UDim.new(0, 4),
			PaddingBottom = UDim.new(0, 4),
		}),
	})
	b.Activated:Connect(function()
		local scale = b:FindFirstChildOfClass("UIScale") or make("UIScale", { Parent = b })
		scale.Scale = 0.9
		TweenService:Create(scale, TweenInfo.new(0.15, Enum.EasingStyle.Back), { Scale = 1 }):Play()
		onClick()
	end)
	return b
end

-- ─────────────────────────────────────────────────────────── kurulum
function Hud.Init(cb)
	callbacks = cb
	local gui = make("ScreenGui", {
		Name = "Hud",
		ResetOnSpawn = false,
		ZIndexBehavior = Enum.ZIndexBehavior.Sibling,
		Parent = player:WaitForChild("PlayerGui"),
	})
	ui.Gui = gui

	-- küçük ekranlarda her şeyi küçült
	local uiScale = make("UIScale", { Parent = gui })
	local function rescale()
		local camera = workspace.CurrentCamera
		local view = camera and camera.ViewportSize or Vector2.new(1280, 720)
		uiScale.Scale = math.clamp(math.min(view.X / 1280, view.Y / 720), 0.55, 1.2)
	end
	rescale()
	workspace.CurrentCamera:GetPropertyChangedSignal("ViewportSize"):Connect(rescale)

	-- üst: para
	local top = make("Frame", {
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 10),
		Size = UDim2.fromOffset(440, 96),
		BackgroundColor3 = PANEL,
		BackgroundTransparency = 0.15,
		Parent = gui,
	}, { corner(18), stroke(3) })
	ui.Coins = label({
		Text = "🪙 0",
		TextColor3 = GOLD,
		Size = UDim2.new(1, -20, 0, 52),
		Position = UDim2.fromOffset(10, 4),
		MaxText = 48,
		Parent = top,
	})
	ui.Sub = label({
		Text = "",
		Size = UDim2.new(1, -20, 0, 30),
		Position = UDim2.fromOffset(10, 58),
		MaxText = 22,
		Parent = top,
	})
	ui.Boost = label({
		Text = "",
		TextColor3 = Color3.fromRGB(255, 240, 120),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 1, 6),
		Size = UDim2.fromOffset(300, 26),
		MaxText = 22,
		Visible = false,
		Parent = top,
	})

	-- alt: fırlat
	ui.Launch = button({
		Text = "FIRLAT! 🚀",
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -24),
		Size = UDim2.fromOffset(280, 88),
		BackgroundColor3 = GREEN,
		MaxText = 46,
		Parent = gui,
	}, function()
		callbacks.Launch()
	end)
	make("UIGradient", {
		Color = ColorSequence.new(Color3.new(1, 1, 1), Color3.fromRGB(170, 170, 170)),
		Rotation = 90,
		Parent = ui.Launch,
	})
	ui.Auto = button({
		Text = "🤖 OTO",
		AnchorPoint = Vector2.new(0, 1),
		Position = UDim2.new(0.5, 150, 1, -34),
		Size = UDim2.fromOffset(110, 56),
		BackgroundColor3 = GREY,
		MaxText = 24,
		Parent = gui,
	}, function()
		callbacks.ToggleAuto()
	end)

	-- sağ: yükseltmeler
	local shop = make("Frame", {
		AnchorPoint = Vector2.new(1, 0.5),
		Position = UDim2.new(1, -12, 0.5, 0),
		Size = UDim2.fromOffset(320, 470),
		BackgroundColor3 = PANEL,
		BackgroundTransparency = 0.15,
		Parent = gui,
	}, { corner(18), stroke(3) })
	label({
		Text = "⬆️ YÜKSELTMELER",
		Size = UDim2.new(1, -20, 0, 36),
		Position = UDim2.fromOffset(10, 6),
		Parent = shop,
	})
	local list = make("Frame", {
		BackgroundTransparency = 1,
		Position = UDim2.fromOffset(10, 48),
		Size = UDim2.new(1, -20, 1, -58),
		Parent = shop,
	}, { make("UIListLayout", { Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }) })

	ui.Rows = {}
	for i, def in Config.Upgrades do
		local row = make("Frame", {
			LayoutOrder = i,
			Size = UDim2.new(1, 0, 0, 72),
			BackgroundColor3 = Color3.fromRGB(45, 58, 95),
			Parent = list,
		}, { corner(12) })
		local title = label({
			Text = def.Icon .. " " .. def.Name,
			TextXAlignment = Enum.TextXAlignment.Left,
			Position = UDim2.fromOffset(8, 4),
			Size = UDim2.new(1, -112, 0, 28),
			MaxText = 22,
			Parent = row,
		})
		local info = label({
			Text = "",
			TextXAlignment = Enum.TextXAlignment.Left,
			TextColor3 = Color3.fromRGB(190, 210, 255),
			Position = UDim2.fromOffset(8, 36),
			Size = UDim2.new(1, -112, 0, 26),
			MaxText = 18,
			Parent = row,
		})
		local buy = button({
			Text = "",
			AnchorPoint = Vector2.new(1, 0),
			Position = UDim2.new(1, -6, 0, 6),
			Size = UDim2.fromOffset(98, 36),
			BackgroundColor3 = GREEN,
			MaxText = 20,
			Parent = row,
		}, function()
			callbacks.Buy(def.Id, 1)
		end)
		local max = button({
			Text = "MAX",
			AnchorPoint = Vector2.new(1, 0),
			Position = UDim2.new(1, -6, 0, 44),
			Size = UDim2.fromOffset(98, 24),
			BackgroundColor3 = Color3.fromRGB(60, 120, 220),
			MaxText = 16,
			Parent = row,
		}, function()
			callbacks.Buy(def.Id, "max")
		end)
		ui.Rows[def.Id] = { Title = title, Info = info, Buy = buy, Max = max }
	end

	ui.Rebirth = button({
		LayoutOrder = 100,
		Text = "",
		Size = UDim2.new(1, 0, 0, 64),
		BackgroundColor3 = PURPLE,
		MaxText = 20,
		Parent = list,
	}, function()
		callbacks.Rebirth()
	end)

	-- sol: Robux mağazası
	local store = make("Frame", {
		AnchorPoint = Vector2.new(0, 0.5),
		Position = UDim2.new(0, 12, 0.5, 0),
		Size = UDim2.fromOffset(170, 250),
		BackgroundTransparency = 1,
		Parent = gui,
	}, { make("UIListLayout", { Padding = UDim.new(0, 10) }) })
	local storeItems = {
		{ Kind = "Pass", Key = "DoubleCoins", Color = Color3.fromRGB(240, 170, 30) },
		{ Kind = "Pass", Key = "AutoLaunch", Color = Color3.fromRGB(60, 160, 230) },
		{ Kind = "Product", Key = "CoinPack", Color = Color3.fromRGB(230, 190, 40) },
		{ Kind = "Product", Key = "Boost", Color = Color3.fromRGB(230, 80, 120) },
	}
	ui.StoreButtons = {}
	for _, item in storeItems do
		local def = if item.Kind == "Pass" then Config.GamePasses[item.Key] else Config.Products[item.Key]
		ui.StoreButtons[item.Key] = button({
			Text = def.Icon .. " " .. def.Name,
			Size = UDim2.new(1, 0, 0, 52),
			BackgroundColor3 = item.Color,
			MaxText = 20,
			Parent = store,
		}, function()
			callbacks.Purchase(item.Kind, item.Key)
		end)
	end

	-- uçuş göstergesi
	ui.Altitude = label({
		Text = "",
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 130),
		Size = UDim2.fromOffset(600, 80),
		MaxText = 72,
		Visible = false,
		Parent = gui,
	})
	ui.Zone = label({
		Text = "",
		TextColor3 = Color3.fromRGB(140, 230, 255),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 212),
		Size = UDim2.fromOffset(600, 44),
		MaxText = 40,
		Visible = false,
		Parent = gui,
	})

	-- bildirim
	ui.Toast = label({
		Text = "",
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.new(0.5, 0, 0.62, 0),
		Size = UDim2.fromOffset(700, 48),
		MaxText = 36,
		TextTransparency = 1,
		Parent = gui,
	})
	ui.Toast:FindFirstChildOfClass("UIStroke").Transparency = 1

	-- para sayacı yumuşakça artar
	RunService.RenderStepped:Connect(function(dt)
		if not state then
			return
		end
		local target = state.Coins
		if math.abs(target - displayedCoins) < 1 then
			displayedCoins = target
		else
			displayedCoins += (target - displayedCoins) * math.min(1, dt * 8)
		end
		ui.Coins.Text = "🪙 " .. Format.Number(displayedCoins)
	end)
end

-- ─────────────────────────────────────────────────────────── güncelleme
function Hud.SetState(newState)
	if not newState then
		return
	end
	state = newState

	local sub = "+" .. Format.Number(state.IncomePerSec) .. "/sn  •  Rekor: " .. Format.Meters(state.Best)
	if state.Rebirths > 0 then
		sub ..= "  •  ⭐" .. state.Rebirths
	end
	ui.Sub.Text = sub

	ui.Boost.Visible = state.BoostLeft > 0
	ui.Boost.Text = "⚡ 2x takviye: " .. Format.Time(state.BoostLeft)

	for _, def in Config.Upgrades do
		local row = ui.Rows[def.Id]
		local level = state.Upgrades[def.Id] or 0
		local cost = Config.UpgradeCost(def, level)
		local now = Config.UpgradeEffect(def, level)
		local nextValue = Config.UpgradeEffect(def, level + 1)
		local effect
		if def.IncomePerLevel then
			effect = "+" .. Format.Number(now) .. " → +" .. Format.Number(nextValue) .. " /sn"
		else
			effect = Format.Multiplier(now) .. " → " .. Format.Multiplier(nextValue) .. " " .. def.Desc
		end
		row.Title.Text = def.Icon .. " " .. def.Name .. "  Sv." .. level
		row.Info.Text = effect
		row.Buy.Text = "🪙 " .. Format.Number(cost)
		local affordable = state.Coins >= cost
		row.Buy.BackgroundColor3 = if affordable then GREEN else GREY
		row.Max.BackgroundColor3 = if affordable then Color3.fromRGB(60, 120, 220) else GREY
	end

	local rebirthCost = Config.RebirthCost(state.Rebirths)
	ui.Rebirth.Text = "⭐ YENİDEN DOĞ  "
		.. Format.Multiplier(Config.RebirthMultiplier(state.Rebirths))
		.. " → "
		.. Format.Multiplier(Config.RebirthMultiplier(state.Rebirths + 1))
		.. "\n🪙 "
		.. Format.Number(rebirthCost)
	ui.Rebirth.BackgroundColor3 = if state.Coins >= rebirthCost then PURPLE else GREY

	ui.StoreButtons.DoubleCoins.Text = if state.Passes.DoubleCoins then "💰 2x Para ✅" else "💰 2x Para"
	ui.StoreButtons.AutoLaunch.Text = if state.Passes.AutoLaunch
		then "🤖 Oto Fırlatma ✅"
		else "🤖 Oto Fırlatma"
end

function Hud.GetState()
	return state
end

function Hud.SetLaunching(launching: boolean)
	ui.Launch.Text = if launching then "UÇUYOR... 🎁" else "FIRLAT! 🚀"
	ui.Launch.BackgroundColor3 = if launching then GREY else GREEN
end

function Hud.SetAuto(on: boolean)
	ui.Auto.Text = if on then "🤖 OTO: AÇIK" else "🤖 OTO"
	ui.Auto.BackgroundColor3 = if on then GREEN else GREY
end

function Hud.SetFlight(visible: boolean, altitude: number?, zoneName: string?)
	ui.Altitude.Visible = visible
	ui.Zone.Visible = visible
	if visible then
		ui.Altitude.Text = Format.Meters(altitude or 0)
		ui.Zone.Text = zoneName or ""
	end
end

local toastToken = 0
function Hud.Toast(text: string, color: Color3?)
	toastToken += 1
	local token = toastToken
	local t = ui.Toast
	t.Text = text
	t.TextColor3 = color or Color3.new(1, 1, 1)
	t.TextTransparency = 0
	fadeStroke(t, 0, 0)
	t.Position = UDim2.new(0.5, 0, 0.62, 0)
	TweenService
		:Create(t, TweenInfo.new(0.3, Enum.EasingStyle.Back), { Position = UDim2.new(0.5, 0, 0.58, 0) })
		:Play()
	task.delay(2.2, function()
		if token == toastToken then
			TweenService:Create(t, TweenInfo.new(0.5), { TextTransparency = 1 }):Play()
			fadeStroke(t, 1, 0.5)
		end
	end)
end

-- fırlat butonundan yükselen "+para" yazısı
function Hud.RewardPopup(text: string)
	local pop = label({
		Text = text,
		TextColor3 = GOLD,
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -120),
		Size = UDim2.fromOffset(400, 56),
		MaxText = 50,
		Parent = ui.Gui,
	})
	local tween = TweenService:Create(pop, TweenInfo.new(1.4, Enum.EasingStyle.Quad), {
		Position = UDim2.new(0.5, 0, 1, -260),
		TextTransparency = 1,
	})
	tween:Play()
	fadeStroke(pop, 1, 1.4)
	tween.Completed:Connect(function()
		pop:Destroy()
	end)
end

return Hud
