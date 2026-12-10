/**
 * Test production API endpoints
 * Tests the actual API responses on production
 */

const PROD_URL = 'https://bilimjolu-sable.vercel.app'

async function testAPI(endpoint, description) {
  console.log(`\n🔍 Testing: ${description}`)
  console.log(`   URL: ${PROD_URL}${endpoint}`)
  
  try {
    const response = await fetch(`${PROD_URL}${endpoint}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    })
    
    console.log(`   Status: ${response.status} ${response.statusText}`)
    
    const contentType = response.headers.get('content-type')
    console.log(`   Content-Type: ${contentType}`)
    
    if (contentType?.includes('application/json')) {
      const data = await response.json()
      console.log(`   Response:`, JSON.stringify(data, null, 2))
      return { status: response.status, data }
    } else {
      const text = await response.text()
      console.log(`   Response: ${text.substring(0, 200)}...`)
      return { status: response.status, text: text.substring(0, 200) }
    }
  } catch (error) {
    console.error(`   ❌ Error:`, error.message)
    return { error: error.message }
  }
}

async function main() {
  console.log('🚀 Testing Production API Endpoints')
  console.log('=' .repeat(60))
  
  // Test API endpoints that students use
  const endpoints = [
    { path: '/api/student/grades?auto=1', desc: 'Student grades API (auto)' },
    { path: '/api/student/achievements', desc: 'Student achievements API' },
    { path: '/api/student/schedule', desc: 'Student schedule API' },
    { path: '/api/student/profile', desc: 'Student profile API' },
    { path: '/api/student/dashboard', desc: 'Student dashboard API' },
  ]
  
  const results = []
  
  for (const endpoint of endpoints) {
    const result = await testAPI(endpoint.path, endpoint.desc)
    results.push({ ...endpoint, ...result })
    
    // Wait a bit between requests
    await new Promise(resolve => setTimeout(resolve, 500))
  }
  
  console.log('\n' + '='.repeat(60))
  console.log('📊 Summary')
  console.log('=' .repeat(60))
  
  results.forEach(r => {
    const statusIcon = r.status === 401 ? '🔒' : r.status === 200 ? '✅' : '❌'
    console.log(`${statusIcon} ${r.desc}: ${r.status || 'ERROR'}`)
    
    // Check for Prisma errors
    if (r.data?.message && r.data.message.includes('parent')) {
      console.log('   ⚠️  DETECTED: Prisma still referencing Parent model!')
    }
  })
  
  console.log('\n💡 Expected: All endpoints should return 401 (Unauthorized) since we are not logged in')
  console.log('💡 Bad sign: If any endpoint returns error about "parent" field, Prisma Client needs regeneration')
}

main()
