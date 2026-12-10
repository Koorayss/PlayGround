-- Sunucu giriş noktası
local DataService = require(script.DataService)
local GameService = require(script.GameService)
local MapBuilder = require(script.MapBuilder)

MapBuilder.Build()
DataService.Start()
GameService.Start()
print("[HediyeyiUzayaFirlat] sunucu hazır")
