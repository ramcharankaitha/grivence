# Deploy to Vercel then push to Git
# Usage: .\deploy.ps1 [commit-message]

param(
    [string]$CommitMessage = "Deploy to Vercel"
)

Write-Host "🚀 Starting deployment process..." -ForegroundColor Cyan

# Step 1: Deploy to Vercel
Write-Host "`n📦 Deploying to Vercel..." -ForegroundColor Yellow
try {
    vercel --prod
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Vercel deployment failed!" -ForegroundColor Red
        exit 1
    }
    Write-Host "✅ Vercel deployment successful!" -ForegroundColor Green
} catch {
    Write-Host "❌ Error deploying to Vercel: $_" -ForegroundColor Red
    exit 1
}

# Step 2: Add all changes to git
Write-Host "`n📝 Staging changes..." -ForegroundColor Yellow
git add .
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to stage changes!" -ForegroundColor Red
    exit 1
}

# Step 3: Commit changes
Write-Host "💾 Committing changes..." -ForegroundColor Yellow
git commit -m $CommitMessage
if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  No changes to commit or commit failed" -ForegroundColor Yellow
}

# Step 4: Push to Git
Write-Host "`n📤 Pushing to Git..." -ForegroundColor Yellow
try {
    git push
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Git push failed!" -ForegroundColor Red
        exit 1
    }
    Write-Host "✅ Git push successful!" -ForegroundColor Green
} catch {
    Write-Host "❌ Error pushing to Git: $_" -ForegroundColor Red
    exit 1
}

Write-Host "`n🎉 Deployment complete! Vercel deployed and changes pushed to Git." -ForegroundColor Green

