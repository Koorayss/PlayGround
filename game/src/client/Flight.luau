-- Uçuş animasyonu (sadece görsel). Gerçek yükseklik ve para sunucudan gelir.
-- Yükseklik trilyonlara çıkabildiği için görsel yükseklik logaritmik ölçeklenir.
local Lighting = game:GetService("Lighting")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")

local Config = require(ReplicatedStorage.Shared.Config)

local Flight = {}

local camera = workspace.CurrentCamera

local function visualHeight(height: number): number
	return 40 * math.log(1 + height / 10)
end

local function makeGift(): PVInstance
	local assets = ReplicatedStorage:FindFirstChild("Assets")
	local template = assets and assets:FindFirstChild("Gift")
	local gift
	if template then
		gift = template:Clone()
	else
		gift = Instance.new("Model")
		gift.Name = "Gift"
		local box = Instance.new("Part")
		box.Size = Vector3.new(4, 4, 4)
		box.Color = Color3.fromRGB(220, 40, 60)
		box.Material = Enum.Material.SmoothPlastic
		box.Parent = gift
		for _, size in { Vector3.new(4.1, 4.1, 0.7), Vector3.new(0.7, 4.1, 4.1) } do
			local ribbon = Instance.new("Part")
			ribbon.Size = size
			ribbon.Color = Color3.fromRGB(255, 210, 60)
			ribbon.Material = Enum.Material.Neon
			ribbon.CFrame = box.CFrame
			ribbon.Parent = gift
		end
		gift.PrimaryPart = box
	end
	local parts = if gift:IsA("BasePart") then { gift } else gift:GetDescendants()
	for _, p in parts do
		if p:IsA("BasePart") then
			p.Anchored = true
			p.CanCollide = false
			p.CanQuery = false
		end
	end
	-- uçuşta parıltı ve iz
	local root = if gift:IsA("BasePart")
		then gift
		else (gift :: Model).PrimaryPart or gift:FindFirstChildWhichIsA("BasePart", true)
	if root then
		local sparkle = Instance.new("ParticleEmitter")
		sparkle.Texture = "rbxasset://textures/particles/sparkles_main.dds"
		sparkle.Color = ColorSequence.new(Color3.fromRGB(255, 220, 90))
		sparkle.Rate = 40
		sparkle.Lifetime = NumberRange.new(0.6, 1.2)
		sparkle.Speed = NumberRange.new(2, 6)
		sparkle.SpreadAngle = Vector2.new(180, 180)
		sparkle.Size = NumberSequence.new(0.8, 0)
		sparkle.Parent = root
	end
	return gift
end

local function startPosition(): Vector3
	local map = workspace:FindFirstChild("Map")
	local point = map and map:FindFirstChild("LaunchPoint")
	if point then
		return point.Position
	end
	return Vector3.new(0, 10, 0)
end

local savedLighting = nil
local function setSky(zone, duration: number)
	local atmosphere = Lighting:FindFirstChildOfClass("Atmosphere")
	TweenService:Create(Lighting, TweenInfo.new(duration), { ClockTime = zone.Clock }):Play()
	if atmosphere then
		TweenService:Create(atmosphere, TweenInfo.new(duration), { Color = zone.Sky }):Play()
	end
end

local function saveSky()
	local atmosphere = Lighting:FindFirstChildOfClass("Atmosphere")
	savedLighting = {
		ClockTime = Lighting.ClockTime,
		Color = atmosphere and atmosphere.Color,
	}
end

local function restoreSky(duration: number)
	if not savedLighting then
		return
	end
	local atmosphere = Lighting:FindFirstChildOfClass("Atmosphere")
	TweenService:Create(Lighting, TweenInfo.new(duration), { ClockTime = savedLighting.ClockTime }):Play()
	if atmosphere and savedLighting.Color then
		TweenService:Create(atmosphere, TweenInfo.new(duration), { Color = savedLighting.Color }):Play()
	end
end

-- result: sunucudan { Height, Coins, Zone, NewRecord, NewZone }
-- onProgress(altitude, zoneName) her karede çağrılır
function Flight.Play(result, onProgress: (number, string) -> ())
	local height = result.Height
	local duration = math.clamp(2.5 + math.log10(height + 1) * 0.45, 3, 7)
	local topY = visualHeight(height)
	local start = startPosition()
	local gift = makeGift()
	gift:PivotTo(CFrame.new(start))
	gift.Parent = workspace

	saveSky()
	local previousType = camera.CameraType
	camera.CameraType = Enum.CameraType.Scriptable
	local currentZone = 0
	local elapsed = 0
	local spin = 0

	while elapsed < duration do
		elapsed += RunService.RenderStepped:Wait()
		local t = math.min(elapsed / duration, 1)
		local eased = 1 - (1 - t) ^ 3
		local altitude = height * eased
		local pos = start + Vector3.new(math.sin(t * 6) * 3 * t, topY * eased, 0)
		spin += 0.08
		gift:PivotTo(CFrame.new(pos) * CFrame.Angles(spin * 0.7, spin, 0))

		local zoneIndex, zone = Config.ZoneFor(altitude)
		if zoneIndex ~= currentZone then
			currentZone = zoneIndex
			setSky(zone, 0.6)
		end
		onProgress(altitude, zone.Name)

		local back = 22 + 10 * t
		camera.CFrame = CFrame.lookAt(pos + Vector3.new(back * 0.7, -back * 0.25, back), pos)
	end

	task.wait(0.4)
	gift:Destroy()
	camera.CameraType = previousType == Enum.CameraType.Scriptable and Enum.CameraType.Custom or previousType
	restoreSky(1)
end

return Flight
