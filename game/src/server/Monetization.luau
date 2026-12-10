-- Game Pass sahipliği ve Developer Product satın almaları (ProcessReceipt).
local MarketplaceService = game:GetService("MarketplaceService")
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Config = require(ReplicatedStorage.Shared.Config)
local DataService = require(script.Parent.DataService)

local Monetization = {}

-- GameService bunları atar
Monetization.OnPassChanged = function(_player: Player) end
Monetization.GrantProduct = function(_player: Player, _productKey: string, _data): boolean
	return false
end

local owned = {} -- [player] = { [passKey] = true }

local productKeyById = {}
for key, product in Config.Products do
	if product.Id ~= 0 then
		productKeyById[product.Id] = key
	end
end

function Monetization.Owns(player: Player, passKey: string): boolean
	local set = owned[player]
	return set ~= nil and set[passKey] == true
end

function Monetization.LoadPasses(player: Player)
	local set = {}
	owned[player] = set
	for key, pass in Config.GamePasses do
		if pass.Id ~= 0 then
			local ok, has = pcall(function()
				return MarketplaceService:UserOwnsGamePassAsync(player.UserId, pass.Id)
			end)
			if ok and has then
				set[key] = true
			end
		end
	end
end

function Monetization.Release(player: Player)
	owned[player] = nil
end

MarketplaceService.PromptGamePassPurchaseFinished:Connect(function(player, passId, purchased)
	if not purchased then
		return
	end
	for key, pass in Config.GamePasses do
		if pass.Id == passId then
			owned[player] = owned[player] or {}
			owned[player][key] = true
			Monetization.OnPassChanged(player)
		end
	end
end)

MarketplaceService.ProcessReceipt = function(receipt)
	local player = Players:GetPlayerByUserId(receipt.PlayerId)
	if not player then
		return Enum.ProductPurchaseDecision.NotProcessedYet
	end
	local data = DataService.WaitFor(player, 10)
	if not data then
		return Enum.ProductPurchaseDecision.NotProcessedYet
	end
	-- aynı satın alma iki kez verilmesin
	if table.find(data.Receipts, receipt.PurchaseId) then
		return Enum.ProductPurchaseDecision.PurchaseGranted
	end
	local key = productKeyById[receipt.ProductId]
	if not key or not Monetization.GrantProduct(player, key, data) then
		return Enum.ProductPurchaseDecision.NotProcessedYet
	end
	table.insert(data.Receipts, receipt.PurchaseId)
	while #data.Receipts > 50 do
		table.remove(data.Receipts, 1)
	end
	DataService.Save(player)
	return Enum.ProductPurchaseDecision.PurchaseGranted
end

return Monetization
