# 🧪 How to Test Audit Trail & Lifecycle Journey

## ✅ Quick Test (5 minutes)

### **Test 1: Verify Audit Trail is Saved**

**Step 1**: Open Terminal and check audit folder
```powershell
# Navigate to backend folder
cd "C:\Users\KRRISH\.vscode\codes\Hackathon\Aadhaar hackathon\backend"

# View approval workflow audit
Get-Content "audit_logs\approval_workflow.jsonl" | tail -5

# View activity logs audit
Get-Content "audit_logs\activity_logs.jsonl" | tail -5
```

**Expected Output**: JSON lines with timestamps, actions, and user IDs

---

### **Test 2: Complete Workflow Test**

#### **Step 1: Citizen Requests Changes**
1. Open browser: `http://localhost:5173`
2. Login with role: **Citizen**
3. Scroll to "📋 Change Requests & Approvals"
4. Click "+ Request Changes"
5. Select type: "Email"
6. Enter requirements: "Update email to newemail@example.com"
7. Click "Submit"
8. ✅ See: "Change request submitted successfully!"

**Verify Audit**:
```powershell
# Check approval_workflow.jsonl
Get-Content "audit_logs\approval_workflow.jsonl" | ConvertFrom-Json | tail -1

# Should show:
# {
#   "timestamp": "2025-01-18T...",
#   "action": "CITIZEN_REQUEST",
#   "request_id": "REQ...",
#   "citizen_id": "citizen_001",
#   "requirements": "Update email to newemail@example.com",
#   "status": "PENDING"
# }
```

---

#### **Step 2: Operator Reviews Request**
1. **Logout** from Citizen
2. Login with role: **Operator**
3. Scroll to "👥 Citizen Change Requests"
4. See pending request with "1 Pending" badge
5. Click "Review & Forward"
6. Modal shows:
   - Citizen's requirement (in blue box)
   - Your Changes field
   - Internal Notes field
7. Enter changes: "Email verified and updated in system"
8. Enter notes: "All documents verified. Ready for approval."
9. Click "Submit to Admin"
10. ✅ See: "Changes submitted to admin successfully!"

**Verify Audit**:
```powershell
# Check last 2 records
Get-Content "audit_logs\approval_workflow.jsonl" | tail -2 | ConvertFrom-Json

# Should show:
# 1. Previous CITIZEN_REQUEST
# 2. New OPERATOR_SUBMIT with changes and notes
```

---

#### **Step 3: Admin Approves Request**
1. **Logout** from Operator
2. Login with role: **Admin**
3. Scroll to "✅ Request Approvals & Workflow"
4. See pending request count
5. Click "Review" button on the request
6. Modal shows:
   - Citizen's request (blue box)
   - Operator's changes (indigo box)
   - Operator's notes (amber box)
   - Admin notes textarea
7. Enter admin notes: "All checks passed. Approved."
8. Click "✓ Approve"
9. ✅ See: "Request approved successfully!"

**Verify Audit**:
```powershell
# Check last 3 records
Get-Content "audit_logs\approval_workflow.jsonl" | tail -3 | ConvertFrom-Json

# Should show complete workflow:
# 1. CITIZEN_REQUEST
# 2. OPERATOR_SUBMIT
# 3. ADMIN_APPROVE
```

---

#### **Step 4: Check Citizen Dashboard Updates**
1. **Logout** from Admin
2. Login with role: **Citizen**
3. Scroll to "📋 Change Requests & Approvals"
4. ✅ See request moved to "Approved Requests" tab (green)
5. ✅ See new event in "Lifecycle Journey":
   - Date: Today's date
   - Event: "Email Update - Approved"
   - Status: "Completed" ✅
   - Location: "Approval Portal"

---

#### **Step 5: Download Audit History**
1. Still on Citizen dashboard
2. Scroll to bottom
3. Click "📥 Download History" button
4. File downloads: `aadhaar-history-audit-2025-01-18.json`
5. Open file in text editor
6. ✅ Verify it contains:
   - `userData`: Citizen information
   - `timelineEvents`: All lifecycle events including new ✅
   - `approvalHistory`: Complete audit trail with all three stages

**File Structure**:
```json
{
  "userData": { ... },
  "timelineEvents": [
    {
      "date": "2025-01-18",
      "event": "Email Update - Approved",
      "status": "Completed",
      "location": "Approval Portal",
      "icon": "✅"
    },
    { ... other events ... }
  ],
  "requests": [ ... ],
  "approvalHistory": {
    "audit_trail": [
      { "action": "CITIZEN_REQUEST", ... },
      { "action": "OPERATOR_SUBMIT", ... },
      { "action": "ADMIN_APPROVE", ... }
    ],
    "summary": {
      "total_requests": 1,
      "pending": 0,
      "approved": 1,
      "generated_at": "2025-01-18T..."
    }
  }
}
```

---

## 🔍 Detailed Verification Checklist

### **Audit Files Created**
- [ ] `audit_logs/approval_workflow.jsonl` exists
- [ ] `audit_logs/activity_logs.jsonl` exists
- [ ] Files contain line-delimited JSON
- [ ] Each line is valid JSON

### **Citizen Actions Logged**
- [ ] REQUEST_CHANGES action in activity_logs.jsonl
- [ ] CITIZEN_REQUEST action in approval_workflow.jsonl
- [ ] Citizen ID recorded
- [ ] Requirements recorded
- [ ] Timestamp recorded

### **Operator Actions Logged**
- [ ] SUBMIT_CHANGES action in activity_logs.jsonl
- [ ] OPERATOR_SUBMIT action in approval_workflow.jsonl
- [ ] Operator ID recorded
- [ ] Changes recorded
- [ ] Notes recorded
- [ ] Request ID linking to citizen's request

### **Admin Actions Logged**
- [ ] APPROVE_REQUEST or REJECT_REQUEST in activity_logs.jsonl
- [ ] ADMIN_APPROVE or ADMIN_REJECT in approval_workflow.jsonl
- [ ] Admin ID recorded
- [ ] Decision notes recorded
- [ ] Full workflow history preserved

### **Lifecycle Journey Updates**
- [ ] Approved requests appear in timeline
- [ ] New events have ✅ icon
- [ ] Date is today's date
- [ ] Status shows "Completed"
- [ ] Location shows "Approval Portal"
- [ ] Timeline updates in real-time (5 sec)

### **Download History**
- [ ] Button exists on citizen dashboard
- [ ] File downloads successfully
- [ ] Filename includes date
- [ ] File is valid JSON
- [ ] Contains userData
- [ ] Contains timelineEvents
- [ ] Contains approvalHistory with audit_trail
- [ ] Contains summary with counts and timestamp

---

## 📊 Sample Test Results

### **After Citizen Submits Request**

**approval_workflow.jsonl**:
```json
{"timestamp":"2025-01-18T10:30:45.123456","action":"CITIZEN_REQUEST","request_id":"REQ1705586445123","citizen_id":"citizen_001","requirements":"Update email to newemail@example.com","status":"PENDING"}
```

**activity_logs.jsonl**:
```json
{"timestamp":"2025-01-18T10:30:45.123456","role":"CITIZEN","user_id":"citizen_001","action":"REQUEST_CHANGES","entity":"aadhaar_request","entity_id":"REQ1705586445123","details":{"requirements":"Update email to newemail@example.com"}}
```

---

### **After Operator Submits to Admin**

**approval_workflow.jsonl** (new line):
```json
{"timestamp":"2025-01-18T10:45:00.654321","action":"OPERATOR_SUBMIT","request_id":"REQ1705586445123","citizen_id":"citizen_001","operator_id":"operator_001","changes":"Email verified and updated in system","notes":"All documents verified. Ready for approval.","status":"PENDING_APPROVAL"}
```

**activity_logs.jsonl** (new line):
```json
{"timestamp":"2025-01-18T10:45:00.654321","role":"OPERATOR","user_id":"operator_001","action":"SUBMIT_CHANGES","entity":"aadhaar_request","entity_id":"REQ1705586445123","details":{"changes":"Email verified and updated in system","notes":"All documents verified. Ready for approval."}}
```

---

### **After Admin Approves**

**approval_workflow.jsonl** (new line):
```json
{"timestamp":"2025-01-18T11:00:00.987654","action":"ADMIN_APPROVE","request_id":"REQ1705586445123","citizen_id":"citizen_001","admin_id":"admin_001","status":"APPROVED","notes":"All checks passed. Approved."}
```

**activity_logs.jsonl** (new line):
```json
{"timestamp":"2025-01-18T11:00:00.987654","role":"ADMIN","user_id":"admin_001","action":"APPROVE_REQUEST","entity":"aadhaar_request","entity_id":"REQ1705586445123","details":{"notes":"All checks passed. Approved."}}
```

---

## 🐛 Troubleshooting

### **Issue: Audit files not created**
- ✅ Solution: Files auto-create on first action
- Check: `backend/app/services/approval_workflow_service.py` line 18-19

### **Issue: Audit files not updated**
- ✅ Solution: Restart backend server
- Run: `python -m uvicorn app.main:app --reload`

### **Issue: Lifecycle journey not updating**
- ✅ Solution: Wait 5 seconds for auto-refresh
- Or: Refresh page manually (F5)

### **Issue: Download button missing**
- ✅ Solution: Update CitizenDashboard.jsx
- Check: Bottom of citizen dashboard

### **Issue: Downloaded file is empty**
- ✅ Solution: First create a request and approve it
- Then download

---

## ✅ Sign-Off Checklist

After completing all tests, confirm:

- [ ] All 3 audit files working (approval_workflow.jsonl, activity_logs.jsonl)
- [ ] Citizen request saved in audit
- [ ] Operator review saved in audit
- [ ] Admin approval saved in audit
- [ ] Lifecycle journey updated with ✅
- [ ] Download button works
- [ ] Downloaded JSON valid
- [ ] All three user roles verified

**Status**: Ready for production ✅
