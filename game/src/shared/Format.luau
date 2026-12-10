-- Büyük sayıları okunur yapar: 1234 -> 1.23K, 5e12 -> 5.00T
local Format = {}

local SUFFIXES = { "", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc", "Ud", "Dd", "Td" }

function Format.Number(n: number): string
	if n ~= n or n == math.huge then
		return "∞"
	end
	if n < 0 then
		return "-" .. Format.Number(-n)
	end
	if n < 1000 then
		return tostring(math.floor(n))
	end
	local tier = math.floor(math.log10(n) / 3)
	if tier >= #SUFFIXES then
		return string.format("%.2e", n)
	end
	local value = n / 10 ^ (tier * 3)
	local text
	if value >= 100 then
		text = string.format("%.0f", math.floor(value))
	elseif value >= 10 then
		text = string.format("%.1f", math.floor(value * 10) / 10)
	else
		text = string.format("%.2f", math.floor(value * 100) / 100)
	end
	return text .. SUFFIXES[tier + 1]
end

function Format.Meters(n: number): string
	return Format.Number(n) .. " m"
end

function Format.Multiplier(n: number): string
	if n < 1000 then
		return "x" .. string.format(n < 10 and "%.2f" or "%.1f", n)
	end
	return "x" .. Format.Number(n)
end

function Format.Time(seconds: number): string
	seconds = math.max(0, math.floor(seconds))
	local h = seconds // 3600
	local m = (seconds % 3600) // 60
	local s = seconds % 60
	if h > 0 then
		return string.format("%d:%02d:%02d", h, m, s)
	end
	return string.format("%d:%02d", m, s)
end

return Format
