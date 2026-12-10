-- Oyunun tüm ayarları ve formülleri. Denge (balance) değişiklikleri sadece burada yapılır.
-- Hem sunucu hem istemci kullanır; istemci sadece gösterim için hesaplar, karar sunucudadır.

local Config = {}

-- ─────────────────────────────────────────────────────────── fırlatma
Config.LaunchCooldown = 2.5 -- sunucu tarafı en kısa bekleme (sn); uçuş animasyonu zaten daha uzun
Config.BaseHeight = 40 -- hiç yükseltme yokken ortalama yükseklik (m)
Config.HeightRandomness = 0.12 -- ±%12 şans
Config.CoinsPerMeter = 0.25

-- ─────────────────────────────────────────────────────────── çevrimdışı kazanç
Config.OfflineCapHours = 8
Config.OfflineRate = 0.5 -- çevrimdışıyken gelirin yarısı

-- ─────────────────────────────────────────────────────────── yükseltmeler
-- Maliyet üstel büyür: BaseCost * CostGrowth^seviye.
-- Etki doğrusal büyür: 1 + PerLevel * seviye, ve her `MilestoneEvery` seviyede x2 (ödül anı).
-- Bu denge tools/simulate_economy.py ile test edildi: ilk rebirth ~25 dk, Uzay ~1 sa,
-- Mars ~3 sa, Satürn ~15 sa. Değerleri değiştirirsen simülasyonu tekrar çalıştır.
Config.MilestoneEvery = 25

Config.Upgrades = {
	{
		Id = "Power",
		Name = "Fırlatma Gücü",
		Icon = "🚀",
		Desc = "yükseklik",
		BaseCost = 15,
		CostGrowth = 1.25,
		PerLevel = 0.25,
	},
	{
		Id = "Glide",
		Name = "Süzülme",
		Icon = "🪂",
		Desc = "yükseklik",
		BaseCost = 80,
		CostGrowth = 1.28,
		PerLevel = 0.15,
	},
	{
		Id = "Magnet",
		Name = "Para Mıknatısı",
		Icon = "🧲",
		Desc = "para",
		BaseCost = 150,
		CostGrowth = 1.27,
		PerLevel = 0.2,
	},
	{
		Id = "Reindeer",
		Name = "Ren Geyiği Çiftliği",
		Icon = "🦌",
		Desc = "saniyede para",
		BaseCost = 250,
		CostGrowth = 1.22,
		IncomePerLevel = 1,
	},
}

Config.UpgradeById = {}
for _, def in Config.Upgrades do
	Config.UpgradeById[def.Id] = def
end

-- ─────────────────────────────────────────────────────────── bölgeler
-- Height: bu yükseklikten itibaren (m). Bonus: para çarpanı. Clock/Sky: istemci gökyüzü efekti.
Config.Zones = {
	{ Name = "Karlı Tepe", Height = 0, Bonus = 1, Clock = 14, Sky = Color3.fromRGB(199, 226, 255) },
	{ Name = "Bulutlar", Height = 300, Bonus = 1.25, Clock = 15, Sky = Color3.fromRGB(230, 240, 255) },
	{
		Name = "Uçak Katmanı",
		Height = 2_000,
		Bonus = 1.6,
		Clock = 16.5,
		Sky = Color3.fromRGB(150, 200, 255),
	},
	{
		Name = "Kuzey Işıkları",
		Height = 12_000,
		Bonus = 2.2,
		Clock = 19,
		Sky = Color3.fromRGB(90, 255, 190),
	},
	{ Name = "Uzay", Height = 75_000, Bonus = 3, Clock = 0, Sky = Color3.fromRGB(20, 20, 60) },
	{ Name = "Ay", Height = 400_000, Bonus = 4.5, Clock = 0, Sky = Color3.fromRGB(200, 200, 210) },
	{ Name = "Mars", Height = 2_500_000, Bonus = 7, Clock = 0, Sky = Color3.fromRGB(230, 110, 60) },
	{
		Name = "Satürn Halkaları",
		Height = 20_000_000,
		Bonus = 11,
		Clock = 0,
		Sky = Color3.fromRGB(240, 210, 140),
	},
	{
		Name = "Güneş Sistemi Dışı",
		Height = 200_000_000,
		Bonus = 18,
		Clock = 0,
		Sky = Color3.fromRGB(80, 60, 160),
	},
	{ Name = "Samanyolu", Height = 5e9, Bonus = 30, Clock = 0, Sky = Color3.fromRGB(180, 120, 255) },
	{ Name = "Başka Galaksi", Height = 2e11, Bonus = 55, Clock = 0, Sky = Color3.fromRGB(255, 90, 200) },
	{
		Name = "Evrenin Kıyısı",
		Height = 1e13,
		Bonus = 100,
		Clock = 0,
		Sky = Color3.fromRGB(255, 255, 255),
	},
}

function Config.ZoneFor(height: number)
	local index = 1
	for i, zone in Config.Zones do
		if height >= zone.Height then
			index = i
		end
	end
	return index, Config.Zones[index]
end

-- ─────────────────────────────────────────────────────────── rebirth (yeniden doğuş)
function Config.RebirthCost(rebirths: number): number
	return 500_000 * 8 ^ rebirths
end

function Config.RebirthMultiplier(rebirths: number): number
	return 1 + rebirths * 0.5
end

-- ─────────────────────────────────────────────────────────── Robux ürünleri
-- Creator Dashboard'da oluşturup Id'leri buraya yaz. 0 = henüz ayarlanmadı (buton uyarı verir).
Config.GamePasses = {
	DoubleCoins = { Id = 0, Name = "2x Para", Icon = "💰" },
	AutoLaunch = { Id = 0, Name = "Otomatik Fırlatma", Icon = "🤖" },
}

Config.Products = {
	CoinPack = { Id = 0, Name = "Para Paketi", Icon = "🪙" },
	Boost = { Id = 0, Name = "15 dk 2x Takviye", Icon = "⚡", Seconds = 15 * 60 },
}

-- ─────────────────────────────────────────────────────────── formüller
function Config.UpgradeCost(def, level: number): number
	return math.floor(def.BaseCost * def.CostGrowth ^ level)
end

function Config.UpgradeEffect(def, level: number): number
	local milestone = 2 ^ (level // Config.MilestoneEvery)
	if def.IncomePerLevel then
		return def.IncomePerLevel * level * milestone
	end
	return (1 + def.PerLevel * level) * milestone
end

function Config.HeightMultiplier(upgrades, rebirths: number): number
	return Config.UpgradeEffect(Config.UpgradeById.Power, upgrades.Power or 0)
		* Config.UpgradeEffect(Config.UpgradeById.Glide, upgrades.Glide or 0)
		* Config.RebirthMultiplier(rebirths)
end

function Config.CoinMultiplier(upgrades, rebirths: number, doubleCoins: boolean, boosted: boolean): number
	return Config.UpgradeEffect(Config.UpgradeById.Magnet, upgrades.Magnet or 0)
		* Config.RebirthMultiplier(rebirths)
		* (doubleCoins and 2 or 1)
		* (boosted and 2 or 1)
end

function Config.IncomePerSecond(upgrades, rebirths: number, doubleCoins: boolean, boosted: boolean): number
	local base = Config.UpgradeEffect(Config.UpgradeById.Reindeer, upgrades.Reindeer or 0)
	return base * Config.RebirthMultiplier(rebirths) * (doubleCoins and 2 or 1) * (boosted and 2 or 1)
end

-- Ortalama bir fırlatmanın parası (para paketi hesabı için)
function Config.EstimateLaunchCoins(heightMult: number, coinMult: number): number
	local height = Config.BaseHeight * heightMult
	local _, zone = Config.ZoneFor(height)
	return height * Config.CoinsPerMeter * coinMult * zone.Bonus
end

return Config
