-- Workspace'te "Map" yoksa basit bir kış haritası kurar.
-- Blender modellerini ReplicatedStorage/Assets içine koyarsan (PineTree, Launcher, Snowman)
-- onları kullanır; yoksa basit parçalarla yer tutucu yapar.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Lighting = game:GetService("Lighting")

local MapBuilder = {}

local function part(props)
	local p = Instance.new("Part")
	p.Anchored = true
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	for k, v in props do
		p[k] = v
	end
	return p
end

local function asset(name: string)
	local folder = ReplicatedStorage:FindFirstChild("Assets")
	local found = folder and folder:FindFirstChild(name)
	return found and found:Clone()
end

-- Modeli/MeshPart'ı alt yüzeyi yere değecek şekilde yerleştirir
local function placeOnGround(obj: PVInstance, position: Vector3, yaw: number)
	for _, d in obj:GetDescendants() do
		if d:IsA("BasePart") then
			d.Anchored = true
		end
	end
	if obj:IsA("BasePart") then
		obj.Anchored = true
	end
	obj:PivotTo(CFrame.new(position) * CFrame.Angles(0, yaw, 0))
	local boxCFrame, size
	if obj:IsA("Model") then
		boxCFrame, size = obj:GetBoundingBox()
	else
		boxCFrame, size = (obj :: BasePart).CFrame, (obj :: BasePart).Size
	end
	local bottom = boxCFrame.Position.Y - size.Y / 2
	obj:PivotTo(obj:GetPivot() + Vector3.new(0, position.Y - bottom, 0))
end

local function placeholderTree(parent: Instance, position: Vector3, scale: number)
	local model = Instance.new("Model")
	model.Name = "PineTree"
	part({
		Name = "Trunk",
		Shape = Enum.PartType.Cylinder,
		Size = Vector3.new(3 * scale, 1.2 * scale, 1.2 * scale),
		CFrame = CFrame.new(position + Vector3.new(0, 1.5 * scale, 0)) * CFrame.Angles(0, 0, math.rad(90)),
		Color = Color3.fromRGB(107, 66, 38),
		Material = Enum.Material.Wood,
		Parent = model,
	})
	for i = 0, 2 do
		local r = (5 - i * 1.4) * scale
		part({
			Name = "Leaves",
			Shape = Enum.PartType.Ball,
			Size = Vector3.new(r, r, r),
			Position = position + Vector3.new(0, (3.5 + i * 2.3) * scale, 0),
			Color = Color3.fromRGB(62, 142, 65),
			Material = Enum.Material.Grass,
			Parent = model,
		})
	end
	model.Parent = parent
end

function MapBuilder.Build()
	if workspace:FindFirstChild("Map") then
		return workspace.Map
	end
	local baseplate = workspace:FindFirstChild("Baseplate")
	if baseplate then
		baseplate:Destroy()
	end

	local map = Instance.new("Folder")
	map.Name = "Map"

	part({
		Name = "Ground",
		Size = Vector3.new(700, 4, 700),
		Position = Vector3.new(0, -2, 0),
		Color = Color3.fromRGB(240, 248, 255),
		Material = Enum.Material.Snow,
		Parent = map,
	})

	-- fırlatma platformu
	part({
		Name = "Pad",
		Shape = Enum.PartType.Cylinder,
		Size = Vector3.new(1.5, 26, 26),
		CFrame = CFrame.new(0, 0.75, 0) * CFrame.Angles(0, 0, math.rad(90)),
		Color = Color3.fromRGB(200, 40, 50),
		Material = Enum.Material.SmoothPlastic,
		Parent = map,
	})
	part({
		Name = "PadRing",
		Shape = Enum.PartType.Cylinder,
		Size = Vector3.new(1.6, 18, 18),
		CFrame = CFrame.new(0, 0.8, 0) * CFrame.Angles(0, 0, math.rad(90)),
		Color = Color3.fromRGB(255, 255, 255),
		Material = Enum.Material.SmoothPlastic,
		Parent = map,
	})

	local launcher = asset("Launcher")
	if launcher then
		launcher.Parent = map
		placeOnGround(launcher, Vector3.new(0, 1.5, 0), 0)
	else
		part({
			Name = "Launcher",
			Size = Vector3.new(6, 6, 6),
			Position = Vector3.new(0, 4.5, 0),
			Color = Color3.fromRGB(60, 160, 70),
			Material = Enum.Material.SmoothPlastic,
			Parent = map,
		})
	end

	-- istemcinin uçuşu başlattığı nokta
	part({
		Name = "LaunchPoint",
		Size = Vector3.new(1, 1, 1),
		Position = Vector3.new(0, 13, 0),
		Transparency = 1,
		CanCollide = false,
		CanQuery = false,
		Parent = map,
	})

	local spawn = Instance.new("SpawnLocation")
	spawn.Name = "Spawn"
	spawn.Anchored = true
	spawn.Size = Vector3.new(10, 1, 10)
	spawn.Position = Vector3.new(0, 0.5, 26)
	spawn.Color = Color3.fromRGB(255, 255, 255)
	spawn.Material = Enum.Material.SmoothPlastic
	spawn.Neutral = true
	spawn.Duration = 0
	spawn.Parent = map

	-- ağaçlar
	local rng = Random.new(42)
	for i = 1, 60 do
		local angle = rng:NextNumber(0, math.pi * 2)
		local dist = rng:NextNumber(55, 300)
		local pos = Vector3.new(math.cos(angle) * dist, 0, math.sin(angle) * dist)
		local scale = rng:NextNumber(1.6, 3)
		local tree = asset("PineTree")
		if tree then
			if tree:IsA("Model") then
				tree:ScaleTo(scale)
			elseif tree:IsA("BasePart") then
				tree.Size *= scale
			end
			tree.Parent = map
			placeOnGround(tree, pos, rng:NextNumber(0, math.pi * 2))
		else
			placeholderTree(map, pos, scale)
		end
		if i % 6 == 0 then
			local snowman = asset("Snowman")
			if snowman then
				snowman.Parent = map
				placeOnGround(snowman, pos + Vector3.new(8, 0, 0), rng:NextNumber(0, math.pi * 2))
			end
		end
	end

	-- ışık ve atmosfer
	Lighting.ClockTime = 14
	Lighting.Brightness = 2.5
	Lighting.OutdoorAmbient = Color3.fromRGB(160, 175, 200)
	local atmosphere = Lighting:FindFirstChildOfClass("Atmosphere") or Instance.new("Atmosphere")
	atmosphere.Density = 0.3
	atmosphere.Color = Color3.fromRGB(199, 226, 255)
	atmosphere.Decay = Color3.fromRGB(120, 150, 200)
	atmosphere.Haze = 1.5
	atmosphere.Parent = Lighting

	map.Parent = workspace
	return map
end

return MapBuilder
