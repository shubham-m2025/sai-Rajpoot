import requests
import sys
import json
from datetime import datetime

class RestaurantAPITester:
    def __init__(self, base_url="https://sai-mithai-bazar.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {method} {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json() if response.text else {}
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
                self.failed_tests.append({
                    'name': name,
                    'expected': expected_status,
                    'actual': response.status_code,
                    'response': response.text[:200]
                })
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                'name': name,
                'error': str(e)
            })
            return False, {}

    def test_root_api(self):
        """Test root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_seed_data(self):
        """Test data seeding"""
        return self.run_test("Seed Data", "POST", "seed", 200)

    def test_get_menu_all(self):
        """Test getting all menu items"""
        success, response = self.run_test("Get All Menu Items", "GET", "menu", 200)
        if success and isinstance(response, list):
            print(f"   Found {len(response)} menu items")
            return True, response
        return False, {}

    def test_get_menu_by_category(self):
        """Test getting menu items by category"""
        categories = ['sweets', 'food', 'fast_food']
        for category in categories:
            success, response = self.run_test(
                f"Get Menu - {category}", 
                "GET", 
                "menu", 
                200, 
                params={'category': category}
            )
            if success:
                print(f"   Found {len(response) if isinstance(response, list) else 0} items in {category}")
        return True, {}

    def test_admin_login(self):
        """Test admin login"""
        login_data = {"username": "admin", "password": "admin123"}
        success, response = self.run_test(
            "Admin Login", 
            "POST", 
            "admin/login", 
            200, 
            data=login_data
        )
        if success and 'token' in response:
            self.token = response['token']
            print(f"   Login successful, token obtained")
            return True
        return False

    def test_get_orders(self):
        """Test getting orders (requires auth)"""
        if not self.token:
            print("⚠️  Skipping orders test - no auth token")
            return True
        return self.run_test("Get Orders", "GET", "orders", 200)

    def test_gallery_images(self):
        """Test getting gallery images"""
        success, response = self.run_test("Get Gallery Images", "GET", "gallery", 200)
        if success:
            print(f"   Found {len(response) if isinstance(response, list) else 0} gallery images")
        return success, response

    def test_create_order(self):
        """Test creating an order"""
        test_order = {
            "customer_name": "Test Customer",
            "customer_phone": "9999999999",
            "customer_address": "Test Address, Bhadohi",
            "items": [
                {
                    "menu_item_id": "test-id",
                    "name": "Test Laddu",
                    "price": 40,
                    "quantity": 2
                }
            ],
            "total_amount": 80,
            "order_type": "delivery",
            "notes": "Test order"
        }
        return self.run_test("Create Order", "POST", "orders", 201, data=test_order)

    def test_menu_item_crud(self):
        """Test menu item CRUD operations (requires auth)"""
        if not self.token:
            print("⚠️  Skipping CRUD test - no auth token")
            return True
            
        # Create menu item
        test_item = {
            "name": "Test Sweet",
            "name_hindi": "टेस्ट मिठाई",
            "price": 50,
            "category": "sweets",
            "description": "Test sweet item",
            "available": True
        }
        
        success, response = self.run_test(
            "Create Menu Item", 
            "POST", 
            "menu", 
            201, 
            data=test_item
        )
        
        if success and 'id' in response:
            item_id = response['id']
            print(f"   Created item with ID: {item_id}")
            
            # Get the item
            self.run_test(
                "Get Menu Item", 
                "GET", 
                f"menu/{item_id}", 
                200
            )
            
            # Update the item
            update_data = {"price": 60}
            self.run_test(
                "Update Menu Item", 
                "PUT", 
                f"menu/{item_id}", 
                200, 
                data=update_data
            )
            
            # Delete the item
            self.run_test(
                "Delete Menu Item", 
                "DELETE", 
                f"menu/{item_id}", 
                200
            )
            
        return success

def main():
    print("🏪 Starting Sai Rajput Sweet & Restaurant API Tests")
    print("=" * 60)
    
    tester = RestaurantAPITester()
    
    # Test sequence
    tests = [
        tester.test_root_api,
        tester.test_seed_data,
        tester.test_get_menu_all,
        tester.test_get_menu_by_category,
        tester.test_gallery_images,
        tester.test_admin_login,
        tester.test_get_orders,
        tester.test_create_order,
        tester.test_menu_item_crud,
    ]
    
    # Run all tests
    for test in tests:
        try:
            test()
        except Exception as e:
            print(f"❌ Test failed with exception: {str(e)}")
            tester.failed_tests.append({'name': test.__name__, 'error': str(e)})
    
    # Print results
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.failed_tests:
        print("\n❌ Failed Tests:")
        for failed in tester.failed_tests:
            error_msg = failed.get('error', f"Status {failed.get('actual')} (expected {failed.get('expected')})")
            print(f"   - {failed['name']}: {error_msg}")
    
    success_rate = (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
    print(f"\n🎯 Success Rate: {success_rate:.1f}%")
    
    return 0 if success_rate >= 70 else 1

if __name__ == "__main__":
    sys.exit(main())