-- Sunucu oluşturur, istemci bekler. Tüm ağ iletişimi buradaki isimlerle yapılır.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")

local DEFINITIONS = {
	GetState = "RemoteFunction", -- istemci açılışta tüm durumu ister
	Launch = "RemoteFunction",
	BuyUpgrade = "RemoteFunction",
	Rebirth = "RemoteFunction",
	State = "RemoteEvent", -- sunucu -> istemci: güncel durum
	Notify = "RemoteEvent", -- sunucu -> istemci: kısa mesaj
}

local Remotes = {}

if RunService:IsServer() then
	local folder = ReplicatedStorage:FindFirstChild("Remotes")
	if not folder then
		folder = Instance.new("Folder")
		folder.Name = "Remotes"
		folder.Parent = ReplicatedStorage
	end
	for name, className in DEFINITIONS do
		local remote = folder:FindFirstChild(name)
		if not remote then
			remote = Instance.new(className)
			remote.Name = name
			remote.Parent = folder
		end
		Remotes[name] = remote
	end
else
	local folder = ReplicatedStorage:WaitForChild("Remotes")
	for name in DEFINITIONS do
		Remotes[name] = folder:WaitForChild(name)
	end
end

return Remotes
