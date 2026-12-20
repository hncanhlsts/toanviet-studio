// Lưu & cập nhật: bản sao tài liệu → PDF (và ảnh từng trang). Chạy bằng một tiến trình PowerShell riêng, mở bản sao
// ở chế độ chỉ đọc trong một Word riêng, ghi số tiến trình Word đó ra tệp để đóng đúng nó nếu quá giờ.
module.exports = String.raw`
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$job = [IO.File]::ReadAllText($env:TVS_JOB, [Text.Encoding]::UTF8) | ConvertFrom-Json
try {
  $pdf = Join-Path "$($job.folder)" "$($job.pdf)"
  $tmp = "$($job.copy)" + '.pdf'
  $truoc = @(Get-Process WINWORD -ErrorAction SilentlyContinue | ForEach-Object Id)
  $w = New-Object -ComObject Word.Application
  $moi = @(Get-Process WINWORD | ForEach-Object Id | Where-Object { $truoc -notcontains $_ })
  if ($moi.Count -eq 1) { [IO.File]::WriteAllText("$($job.pidFile)", "$($moi[0])") }
  try {
    $w.DisplayAlerts = 0
    $d = $w.Documents.Open("$($job.copy)", $false, $true, $false)
    $d.ExportAsFixedFormat($tmp, 17)
    $d.Close($false)
  } finally { if ($w.Documents.Count -eq 0) { $w.Quit() } }
  # ghi đè nội dung tệp cũ (không xoá rồi tạo lại) để Google Drive giữ nguyên đường liên kết của tệp
  try { [IO.File]::WriteAllBytes($pdf, [IO.File]::ReadAllBytes($tmp)) } catch { 'ERR:Không ghi được ' + $pdf + ' (tệp đang mở ở chương trình khác?)'; exit }
  Remove-Item -LiteralPath $tmp -ErrorAction SilentlyContinue
  $loi = $false
    $n = 0
    if ("$($job.images)" -eq '1') {
      try {
        Add-Type -AssemblyName System.Runtime.WindowsRuntime
        [void][Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
        [void][Windows.Data.Pdf.PdfDocument, Windows.Data.Pdf, ContentType = WindowsRuntime]
        [void][Windows.Storage.Streams.InMemoryRandomAccessStream, Windows.Storage.Streams, ContentType = WindowsRuntime]
        $ms = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 }
        $mOp = $ms | Where-Object { $_.GetParameters()[0].ParameterType.Name -like 'IAsyncOperation?1' } | Select-Object -First 1
        $mAc = $ms | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction' } | Select-Object -First 1
        function Cho($op, $t) { $k = $mOp.MakeGenericMethod($t).Invoke($null, @($op)); $k.Wait(); $k.Result }
        $f = Cho ([Windows.Storage.StorageFile]::GetFileFromPathAsync($pdf)) ([Windows.Storage.StorageFile])
        $pd = Cho ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($f)) ([Windows.Data.Pdf.PdfDocument])
        $dir = Join-Path "$($job.folder)" ([IO.Path]::GetFileNameWithoutExtension("$($job.pdf)") + ' (ảnh)')
        [void][IO.Directory]::CreateDirectory($dir)
        for ($i = 0; $i -lt $pd.PageCount; $i++) {
          $page = $pd.GetPage($i); $st = New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
          $opt = New-Object Windows.Data.Pdf.PdfPageRenderOptions; $opt.DestinationWidth = 1600
          $mAc.Invoke($null, @($page.RenderToStreamAsync($st, $opt))).Wait()
          $in = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($st.GetInputStreamAt(0))
          $out = [IO.File]::Create((Join-Path $dir ('trang-{0:d2}.png' -f ($i + 1))))
          $in.CopyTo($out); $out.Close(); $in.Close(); $st.Dispose(); $page.Dispose(); $n++
        }
        # bản mới ít trang hơn: bỏ ảnh trang thừa do chính lệnh này tạo trước đó
        Get-ChildItem -LiteralPath $dir -Filter 'trang-*.png' | Where-Object { $_.Name -match '^trang-(\d+)\.png$' -and [int]$Matches[1] -gt $n } | Remove-Item
      } catch { "ERR:Đã cập nhật PDF, nhưng không tạo được ảnh: $($_.Exception.Message)"; $loi = $true }
    }
    if (-not $loi) { "OK:$n" }
} catch { 'ERR:Không xuất được PDF: ' + $_.Exception.Message }
`;
