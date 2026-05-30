# ==================================
# 校园墙 SaaS 部署脚本
# 使用方法:
#   1. 修改 $SERVER 为你的服务器 IP
#   2. 确保 SSH 密钥已配置
#   3. 运行: .\deploy.ps1
# ==================================

$SERVER = "your-server-ip"
$SERVER_DIR = "/home/app/campus-wall"
$LOCAL_DIR = "C:\your-path\campus-wall\server"
$KEY = "$env:USERPROFILE\.ssh\your-key.pem"

Write-Host "================================="
Write-Host "  Campus Wall Deploy"
Write-Host "================================="

Write-Host ""
Write-Host "[1/3] Uploading code..."
scp -i $KEY -o StrictHostKeyChecking=no -r $LOCAL_DIR root@${SERVER}:${SERVER_DIR}

Write-Host ""
Write-Host "[2/3] Installing and starting..."
ssh -i $KEY -o StrictHostKeyChecking=no root@${SERVER} "cd ${SERVER_DIR}/server ; bash setup.sh"

Write-Host ""
Write-Host "[3/3] Verifying..."
ssh -i $KEY -o StrictHostKeyChecking=no root@${SERVER} "curl -s http://localhost:3000/v1/schools"

Write-Host ""
Write-Host "================================="
Write-Host "  Done"
Write-Host "================================="
