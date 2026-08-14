Add-Type -AssemblyName System.Drawing

function Generate-IconPng {
    param(
        [int]$size,
        [string]$outPath
    )

    $bmp = New-Object System.Drawing.Bitmap $size, $size
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.Clear([System.Drawing.Color]::Transparent)

    # Background rounded rect
    $rect = New-Object System.Drawing.RectangleF 0, 0, $size, $size
    $radius = $size * 0.25
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $path.AddArc($rect.X, $rect.Y, $radius * 2, $radius * 2, 180, 90)
    $path.AddArc($rect.Right - $radius * 2, $rect.Y, $radius * 2, $radius * 2, 270, 90)
    $path.AddArc($rect.Right - $radius * 2, $rect.Bottom - $radius * 2, $radius * 2, $radius * 2, 0, 90)
    $path.AddArc($rect.X, $rect.Bottom - $radius * 2, $radius * 2, $radius * 2, 90, 90)
    $path.CloseFigure()

    $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.PointF 0, 0),
        (New-Object System.Drawing.PointF $size, $size),
        [System.Drawing.ColorTranslator]::FromHtml("#0f172a"),
        [System.Drawing.ColorTranslator]::FromHtml("#1e293b")
    )
    $g.FillPath($bgBrush, $path)

    # Dashed circle for 512
    if ($size -ge 256) {
        $pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(40, 250, 204, 21)), ($size * 0.015)
        $pen.DashPattern = [single[]]@(4.0, 3.0)
        $circleInset = $size * 0.15
        $g.DrawEllipse($pen, $circleInset, $circleInset, ($size - 2 * $circleInset), ($size - 2 * $circleInset))
        $pen.Dispose()
    }

    # Lightning bolt path
    $scale = $size / 512.0
    $boltPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $pts = [System.Drawing.PointF[]]@(
        (New-Object System.Drawing.PointF (280 * $scale), (80 * $scale)),
        (New-Object System.Drawing.PointF (160 * $scale), (272 * $scale)),
        (New-Object System.Drawing.PointF (250 * $scale), (272 * $scale)),
        (New-Object System.Drawing.PointF (232 * $scale), (432 * $scale)),
        (New-Object System.Drawing.PointF (352 * $scale), (240 * $scale)),
        (New-Object System.Drawing.PointF (262 * $scale), (240 * $scale))
    )
    $boltPath.AddPolygon($pts)

    # Bolt glow/shadow
    $glowBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(40, 245, 158, 11))
    $glowPen = New-Object System.Drawing.Pen $glowBrush, ($scale * 16)
    $glowPen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
    $g.DrawPath($glowPen, $boltPath)
    $glowPen.Dispose()
    $glowBrush.Dispose()

    # Bolt gradient fill
    $boltBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.PointF 0, (80 * $scale)),
        (New-Object System.Drawing.PointF 0, (432 * $scale)),
        [System.Drawing.ColorTranslator]::FromHtml("#facc15"),
        [System.Drawing.ColorTranslator]::FromHtml("#f97316")
    )
    $g.FillPath($boltBrush, $boltPath)

    $fullOutPath = [System.IO.Path]::GetFullPath($outPath)
    $parentDir = [System.IO.Path]::GetDirectoryName($fullOutPath)
    if (-not (Test-Path $parentDir)) {
        New-Item -ItemType Directory -Path $parentDir -Force | Out-Null
    }

    $bmp.Save($fullOutPath, [System.Drawing.Imaging.ImageFormat]::Png)
    Write-Host "Generado: $fullOutPath"

    $boltBrush.Dispose()
    $boltPath.Dispose()
    $bgBrush.Dispose()
    $path.Dispose()
    $g.Dispose()
    $bmp.Dispose()
}

Generate-IconPng -size 192 -outPath "public\icons\icon-192x192.png"
Generate-IconPng -size 512 -outPath "public\icons\icon-512x512.png"
Write-Host "¡Iconos PNG creados correctamente!"
