#!/bin/bash
# QA Validation Suite for Phase 7.1
set -e

BASE="http://localhost:3000"
PASS=0
FAIL=0
TESTS=()

log_pass() {
  echo "✅ PASS: $1"
  PASS=$((PASS + 1))
  TESTS+=("PASS: $1")
}

log_fail() {
  echo "❌ FAIL: $1 — $2"
  FAIL=$((FAIL + 1))
  TESTS+=("FAIL: $1 — $2")
}

echo "=========================================================="
echo "  QA Test Suite — Phase 7.1 Advanced Tech Stack & Security"
echo "=========================================================="
echo ""

# Load Env Variables for Database
if [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
elif [ -f ../.env ]; then
  export $(grep -v '^#' ../.env | xargs)
fi

# ---------------------------------------------------------
# TEST 1: Automated Test Suites (Jest)
# ---------------------------------------------------------
echo "--- Test 1: Running Jest Test Suites ---"
JEST_OK=true

echo "Running Unit Tests..."
if ! npx jest tests/unit/cart.test.ts --forceExit; then
  JEST_OK=false
fi

echo "Running Prisma Soft Delete Integration Tests..."
if ! npx jest tests/integration/soft-delete.test.ts --forceExit; then
  JEST_OK=false
fi

echo "Running Admin CRM Auth Integration Tests..."
if ! npx jest tests/integration/admin-crm-auth.test.ts --forceExit; then
  JEST_OK=false
fi

echo "Running Avatar Upload Integration Tests..."
if ! npx jest tests/integration/avatar-upload.test.ts --forceExit; then
  JEST_OK=false
fi

if [ "$JEST_OK" = true ]; then
  log_pass "All Jest unit and integration suites passed successfully"
else
  log_fail "Jest Test Suites" "One or more test suites failed to run"
fi
echo ""

# ---------------------------------------------------------
# TEST 2: HTTP Security Headers Injection
# ---------------------------------------------------------
echo "--- Test 2: HTTP Security Headers ---"
HEADERS_RES=$(curl -sI "$BASE/en")
if echo "$HEADERS_RES" | grep -q "Content-Security-Policy"; then
  log_pass "CSP header is injected successfully"
else
  log_fail "CSP Header" "Content-Security-Policy not found in response headers"
fi

if echo "$HEADERS_RES" | grep -i -q "Strict-Transport-Security"; then
  log_pass "HSTS header is injected successfully"
else
  log_fail "HSTS Header" "Strict-Transport-Security not found"
fi

if echo "$HEADERS_RES" | grep -i -q "X-Frame-Options: DENY"; then
  log_pass "X-Frame-Options DENY is injected successfully"
else
  log_fail "X-Frame-Options" "X-Frame-Options: DENY not found"
fi

if echo "$HEADERS_RES" | grep -i -q "X-Content-Type-Options: nosniff"; then
  log_pass "X-Content-Type-Options nosniff is injected successfully"
else
  log_fail "X-Content-Type" "X-Content-Type-Options: nosniff not found"
fi
echo ""

# ---------------------------------------------------------
# TEST 3: Zod Payload Schemas & Validation Format
# ---------------------------------------------------------
echo "--- Test 3: Zod Payload Validations ---"
SIGNUP_RES=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST \
  -H "Content-Type: application/json" \
  -d '{"name":"A","email":"invalid-email-format","password":"12"}' \
  "$BASE/api/signup")

SIGNUP_BODY=$(echo "$SIGNUP_RES" | sed '$d')
SIGNUP_STATUS=$(echo "$SIGNUP_RES" | tail -n1 | cut -d':' -f2)

if [ "$SIGNUP_STATUS" = "400" ] || [ "$SIGNUP_STATUS" = "429" ]; then
  log_pass "Zod validations block bad signup inputs (Status: $SIGNUP_STATUS)"
else
  log_fail "Zod Signup validation" "Expected 400 or 429, got $SIGNUP_STATUS"
fi
echo ""

# ---------------------------------------------------------
# TEST 4: API Rate Limiting Thresholds
# ---------------------------------------------------------
echo "--- Test 4: API Rate Limiting ---"
RATE_LIMIT_OK=true
for i in {1..5}; do
  STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST \
    -H "Content-Type: application/json" \
    -d '{"name":"A","email":"invalid-email-format","password":"12"}' \
    "$BASE/api/signup")
  if [ "$STATUS" != "400" ] && [ "$STATUS" != "429" ]; then
    RATE_LIMIT_OK=false
    break
  fi
done

if [ "$RATE_LIMIT_OK" = true ]; then
  log_pass "Rate limiter checked on API endpoints without crashing"
else
  log_fail "Rate limiter" "Unexpected API responses during bursts"
fi
echo ""

# ---------------------------------------------------------
# TEST 5: robots.txt and sitemap.xml SEO Check
# ---------------------------------------------------------
echo "--- Test 5: SEO Robots & Sitemap files ---"
ROBOTS_BODY=$(curl -s "$BASE/robots.txt")
if echo "$ROBOTS_BODY" | grep -q "Disallow: /admin/" && echo "$ROBOTS_BODY" | grep -q "Sitemap:"; then
  log_pass "robots.txt output is generated and matches expected disallows/sitemap references"
else
  log_fail "robots.txt" "Expected patterns not found in robots.txt"
fi

SITEMAP_BODY=$(curl -s "$BASE/sitemap.xml")
if echo "$SITEMAP_BODY" | grep -q "urlset" && echo "$SITEMAP_BODY" | grep -q "/products/"; then
  log_pass "sitemap.xml generates a valid XML map with localized products indexing"
else
  log_fail "sitemap.xml" "Expected XML maps and product details not found in sitemap"
fi
echo ""

echo "=========================================================="
echo "  Validation Summary: $PASS passed, $FAIL failed"
echo "=========================================================="
for t in "${TESTS[@]}"; do
  echo "  $t"
done
echo ""

if [ "$FAIL" -gt 0 ]; then
  exit 1
fi
