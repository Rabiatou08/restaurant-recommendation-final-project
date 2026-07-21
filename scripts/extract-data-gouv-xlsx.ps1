param(
  [Parameter(Mandatory = $true)][string]$InputPath,
  [Parameter(Mandatory = $true)][string]$OutputPath
)

$ErrorActionPreference = "Stop"
$resolvedInput = (Resolve-Path -LiteralPath $InputPath).Path
$resolvedOutput = [System.IO.Path]::GetFullPath($OutputPath)
$workDirectory = Join-Path ([System.IO.Path]::GetTempPath()) ("ogust-data-gouv-" + [guid]::NewGuid())
$zipPath = Join-Path $workDirectory "source.zip"
$expandedPath = Join-Path $workDirectory "expanded"

try {
  New-Item -ItemType Directory -Path $workDirectory | Out-Null
  Copy-Item -LiteralPath $resolvedInput -Destination $zipPath
  Expand-Archive -LiteralPath $zipPath -DestinationPath $expandedPath

  $xl = Join-Path $expandedPath "xl"
  [xml]$shared = Get-Content (Join-Path $xl "sharedStrings.xml")
  $sharedNs = New-Object System.Xml.XmlNamespaceManager($shared.NameTable)
  $sharedNs.AddNamespace("x", "http://schemas.openxmlformats.org/spreadsheetml/2006/main")
  $strings = @($shared.SelectNodes("//x:si", $sharedNs) | ForEach-Object {
    ($_.SelectNodes(".//x:t", $sharedNs) | ForEach-Object { $_.InnerText }) -join ""
  })

  [xml]$sheet = Get-Content (Join-Path $xl "worksheets\sheet1.xml")
  $sheetNs = New-Object System.Xml.XmlNamespaceManager($sheet.NameTable)
  $sheetNs.AddNamespace("x", "http://schemas.openxmlformats.org/spreadsheetml/2006/main")
  $writer = [System.IO.StreamWriter]::new($resolvedOutput, $false, [System.Text.UTF8Encoding]::new($false))
  try {
    foreach ($row in $sheet.SelectNodes("//x:sheetData/x:row[position()>1]", $sheetNs)) {
      $values = @{}
      foreach ($cell in $row.SelectNodes("./x:c", $sheetNs)) {
        $column = $cell.r -replace "\d", ""
        $valueNode = $cell.SelectSingleNode("./x:v", $sheetNs)
        if ($null -eq $valueNode) { $values[$column] = "" }
        elseif ($cell.t -eq "s") { $values[$column] = $strings[[int]$valueNode.InnerText] }
        else { $values[$column] = $valueNode.InnerText }
      }
      $record = [ordered]@{
        geometry = $values["A"]
        externalId = $values["B"]
        category = $values["C"]
        name = $values["D"]
        city = $values["G"]
        street = $values["H"]
        cuisine = $values["I"]
        phone = $values["J"]
      }
      $writer.WriteLine(($record | ConvertTo-Json -Compress))
    }
  } finally {
    $writer.Dispose()
  }
} finally {
  if (Test-Path -LiteralPath $workDirectory) {
    Remove-Item -LiteralPath $workDirectory -Recurse -Force
  }
}
