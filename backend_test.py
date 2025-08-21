import requests
import sys
import json
from datetime import datetime
import time

class LearnMeterAPITester:
    def __init__(self, base_url="https://learnmeter.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_data = {}

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        if data:
            print(f"   Data: {json.dumps(data, indent=2)}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error Response: {json.dumps(error_data, indent=2)}")
                except:
                    print(f"   Error Response: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test the root API endpoint"""
        success, response = self.run_test(
            "Root API Endpoint",
            "GET",
            "",
            200
        )
        return success

    def test_browser_data_endpoints(self):
        """Test browser data CRUD operations"""
        print("\n📊 Testing Browser Data Endpoints")
        
        # Test POST /browser-data
        browser_data = {
            "participantId": "test_participant_001",
            "platform": "Zoom",
            "event": "joined",
            "mouseActivity": 25,
            "keyboardActivity": 15,
            "isTabActive": True,
            "microphoneOn": True,
            "cameraOn": False,
            "chatMessages": 3,
            "engagementScore": 75,
            "participantsCount": 8
        }
        
        success, response = self.run_test(
            "Create Browser Data",
            "POST",
            "browser-data",
            200,
            data=browser_data
        )
        
        if success and 'id' in response:
            self.test_data['browser_data_id'] = response['id']
        
        # Test GET /browser-data (all data)
        success, response = self.run_test(
            "Get All Browser Data",
            "GET",
            "browser-data",
            200
        )
        
        # Test GET /browser-data with participantId filter
        success, response = self.run_test(
            "Get Browser Data by Participant",
            "GET",
            "browser-data",
            200,
            params={"participantId": "test_participant_001"}
        )
        
        # Test GET /browser-data with platform filter
        success, response = self.run_test(
            "Get Browser Data by Platform",
            "GET",
            "browser-data",
            200,
            params={"platform": "Zoom"}
        )
        
        return True

    def test_chat_message_endpoints(self):
        """Test chat message CRUD operations"""
        print("\n💬 Testing Chat Message Endpoints")
        
        # Test POST /chat-message
        chat_data = {
            "participantId": "test_participant_001",
            "platform": "Zoom",
            "totalMessages": 5,
            "newMessage": True
        }
        
        success, response = self.run_test(
            "Create Chat Message",
            "POST",
            "chat-message",
            200,
            data=chat_data
        )
        
        if success and 'id' in response:
            self.test_data['chat_message_id'] = response['id']
        
        # Test GET /chat-message (all data)
        success, response = self.run_test(
            "Get All Chat Messages",
            "GET",
            "chat-message",
            200
        )
        
        # Test GET /chat-message with filters
        success, response = self.run_test(
            "Get Chat Messages by Participant",
            "GET",
            "chat-message",
            200,
            params={"participantId": "test_participant_001"}
        )
        
        return True

    def test_participant_action_endpoints(self):
        """Test participant action CRUD operations"""
        print("\n👤 Testing Participant Action Endpoints")
        
        # Test POST /participant-action
        action_data = {
            "participantId": "test_participant_001",
            "platform": "Zoom",
            "action": "microphone_on",
            "microphoneState": True,
            "cameraState": False,
            "key": "",
            "count": 1
        }
        
        success, response = self.run_test(
            "Create Participant Action",
            "POST",
            "participant-action",
            200,
            data=action_data
        )
        
        if success and 'id' in response:
            self.test_data['participant_action_id'] = response['id']
        
        # Test GET /participant-action (all data)
        success, response = self.run_test(
            "Get All Participant Actions",
            "GET",
            "participant-action",
            200
        )
        
        # Test GET /participant-action with filters
        success, response = self.run_test(
            "Get Participant Actions by Action Type",
            "GET",
            "participant-action",
            200,
            params={"action": "microphone_on"}
        )
        
        return True

    def test_engagement_summary_endpoint(self):
        """Test engagement summary analytics"""
        print("\n📈 Testing Engagement Summary Endpoint")
        
        # Add more test data for better analytics
        test_data_sets = [
            {
                "participantId": "test_participant_002",
                "platform": "Microsoft Teams",
                "event": "periodic_update",
                "mouseActivity": 30,
                "keyboardActivity": 20,
                "isTabActive": True,
                "microphoneOn": False,
                "cameraOn": True,
                "chatMessages": 2,
                "engagementScore": 65
            },
            {
                "participantId": "test_participant_003",
                "platform": "Google Meet",
                "event": "periodic_update",
                "mouseActivity": 40,
                "keyboardActivity": 35,
                "isTabActive": True,
                "microphoneOn": True,
                "cameraOn": True,
                "chatMessages": 7,
                "engagementScore": 90
            }
        ]
        
        # Add test data
        for data in test_data_sets:
            self.run_test(
                f"Add Test Data for {data['platform']}",
                "POST",
                "browser-data",
                200,
                data=data
            )
        
        # Test GET /engagement-summary (all data)
        success, response = self.run_test(
            "Get Overall Engagement Summary",
            "GET",
            "engagement-summary",
            200
        )
        
        if success:
            self.validate_engagement_summary(response, "Overall")
        
        # Test GET /engagement-summary with participantId filter
        success, response = self.run_test(
            "Get Engagement Summary by Participant",
            "GET",
            "engagement-summary",
            200,
            params={"participantId": "test_participant_001"}
        )
        
        if success:
            self.validate_engagement_summary(response, "Participant")
        
        # Test GET /engagement-summary with platform filter
        success, response = self.run_test(
            "Get Engagement Summary by Platform",
            "GET",
            "engagement-summary",
            200,
            params={"platform": "Zoom"}
        )
        
        if success:
            self.validate_engagement_summary(response, "Platform")
        
        return True

    def validate_engagement_summary(self, response, summary_type):
        """Validate engagement summary response structure"""
        print(f"   Validating {summary_type} Summary Structure...")
        
        required_fields = ['summary', 'data']
        summary_fields = ['totalRecords', 'averageEngagement', 'averageMouseActivity', 
                         'averageKeyboardActivity', 'activeSessionPercentage']
        
        # Check main structure
        for field in required_fields:
            if field not in response:
                print(f"   ❌ Missing field: {field}")
                return False
        
        # Check summary fields
        if 'summary' in response:
            for field in summary_fields:
                if field not in response['summary']:
                    print(f"   ❌ Missing summary field: {field}")
                    return False
        
        # Check data is a list
        if not isinstance(response.get('data'), list):
            print(f"   ❌ Data field should be a list")
            return False
        
        print(f"   ✅ {summary_type} Summary structure is valid")
        return True

    def test_error_handling(self):
        """Test API error handling"""
        print("\n🚨 Testing Error Handling")
        
        # Test invalid endpoint
        success, response = self.run_test(
            "Invalid Endpoint",
            "GET",
            "invalid-endpoint",
            404
        )
        
        # Test POST with missing required fields
        success, response = self.run_test(
            "POST with Missing Fields",
            "POST",
            "browser-data",
            422,  # FastAPI validation error
            data={"platform": "Zoom"}  # Missing participantId and event
        )
        
        return True

    def test_cors_configuration(self):
        """Test CORS configuration"""
        print("\n🌐 Testing CORS Configuration")
        
        try:
            response = requests.options(f"{self.api_url}/browser-data")
            cors_headers = {
                'Access-Control-Allow-Origin': response.headers.get('Access-Control-Allow-Origin'),
                'Access-Control-Allow-Methods': response.headers.get('Access-Control-Allow-Methods'),
                'Access-Control-Allow-Headers': response.headers.get('Access-Control-Allow-Headers')
            }
            
            print(f"   CORS Headers: {json.dumps(cors_headers, indent=2)}")
            
            if cors_headers['Access-Control-Allow-Origin']:
                print("   ✅ CORS is configured")
                return True
            else:
                print("   ❌ CORS headers not found")
                return False
                
        except Exception as e:
            print(f"   ❌ CORS test failed: {str(e)}")
            return False

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Learn Meter API Tests")
        print(f"   Base URL: {self.base_url}")
        print(f"   API URL: {self.api_url}")
        
        # Test basic connectivity
        if not self.test_root_endpoint():
            print("❌ Root endpoint failed, stopping tests")
            return 1
        
        # Test all endpoints
        self.test_browser_data_endpoints()
        self.test_chat_message_endpoints()
        self.test_participant_action_endpoints()
        self.test_engagement_summary_endpoint()
        self.test_error_handling()
        self.test_cors_configuration()
        
        # Print final results
        print(f"\n📊 Test Results:")
        print(f"   Tests Run: {self.tests_run}")
        print(f"   Tests Passed: {self.tests_passed}")
        print(f"   Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print(f"❌ {self.tests_run - self.tests_passed} tests failed")
            return 1

def main():
    tester = LearnMeterAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())