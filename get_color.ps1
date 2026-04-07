Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile("c:\Users\Asus\OneDrive\Desktop\hikers heaven\assets\hikers logo.png")
$bmp = New-Object System.Drawing.Bitmap($img)

$colors = @{}

for ($x = 0; $x -lt $bmp.Width; $x += 10) {
    for ($y = 0; $y -lt $bmp.Height; $y += 10) {
        $p = $bmp.GetPixel($x, $y)
        if ($p.A -gt 50) {
            $hex = "#{0:X2}{1:X2}{2:X2}" -f $p.R, $p.G, $p.B
            if ($colors.ContainsKey($hex)) {
                $colors[$hex]++
            } else {
                $colors[$hex] = 1
            }
        }
    }
}

$colors.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 5 | ForEach-Object { 
    Write-Host "$($_.Name): $($_.Value)" 
}
