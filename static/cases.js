// Case Management System
let userCases = JSON.parse(localStorage.getItem('userCases') || '[]');

// Clear all stored data (one-time cleanup)
function clearAllStoredData() {
    localStorage.clear();
    userCases = [];
    showAlert('help', '🧹 All stored data cleared');
    if (document.getElementById('cases-modal') && !document.getElementById('cases-modal').classList.contains('hidden')) {
        loadUserCases();
    }
}

// Create case from incident
function createCaseFromIncident(incidentData, evidenceFiles) {
    const caseId = `CASE_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const newCase = {
        id: caseId,
        type: incidentData.type,
        description: incidentData.description,
        severity: incidentData.severity,
        location: {
            lat: incidentData.lat,
            lng: incidentData.lng,
            address: currentAddress || 'Unknown location'
        },
        timestamp: new Date().toISOString(),
        status: 'Private',
        evidence: evidenceFiles || [],
        lastModified: new Date().toISOString()
    };
    
    userCases.push(newCase);
    localStorage.setItem('userCases', JSON.stringify(userCases));
    
    // Share minimal details even for private cases
    shareMinimalCaseInfo(newCase);
    
    showAlert('help', `📋 Case ${caseId} created successfully`);
    return caseId;
}

// Share minimal case info for community awareness
function shareMinimalCaseInfo(caseData) {
    const minimalInfo = {
        id: caseData.id,
        type: caseData.type,
        timestamp: caseData.timestamp,
        location: {
            area: caseData.location.address.split(',')[0] // Only general area
        },
        status: 'minimal' // Special status for minimal sharing
    };
    
    console.log('Sharing minimal case info:', minimalInfo);
    
    fetch('/api/public-cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(minimalInfo)
    })
    .then(response => response.json())
    .then(data => console.log('Minimal case shared:', data))
    .catch(err => console.log('Failed to share minimal info:', err));
}

// Add evidence to case
function addEvidenceToCase(caseId) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>📎 Add Evidence to ${caseId}</h2>
                <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
            </div>
            <div class="form-group">
                <label>Evidence Type:</label>
                <select id="evidence-type">
                    <option value="photo">Photo Evidence</option>
                    <option value="document">Document</option>
                    <option value="witness">Witness Statement</option>
                    <option value="other">Other</option>
                </select>
            </div>
            <div class="form-group">
                <label>Description:</label>
                <textarea id="evidence-description" placeholder="Describe the evidence..."></textarea>
            </div>
            <div class="form-group">
                <label>File Upload:</label>
                <input type="file" id="evidence-file" accept="image/*,application/pdf,.doc,.docx">
            </div>
            <div class="form-actions">
                <button type="button" onclick="this.closest('.modal').remove()">Cancel</button>
                <button type="button" onclick="submitEvidence('${caseId}', this.closest('.modal'))">Add Evidence</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

// Submit evidence
function submitEvidence(caseId, modal) {
    const type = document.getElementById('evidence-type').value;
    const description = document.getElementById('evidence-description').value;
    const file = document.getElementById('evidence-file').files[0];
    
    if (!description.trim()) {
        showAlert('danger', '❌ Please provide evidence description');
        return;
    }
    
    const caseIndex = userCases.findIndex(c => c.id === caseId);
    if (caseIndex === -1) return;
    
    const evidence = {
        id: Date.now(),
        type: type,
        description: description,
        timestamp: new Date().toISOString(),
        fileName: file ? file.name : null,
        fileSize: file ? file.size : null
    };
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            evidence.fileData = e.target.result;
            userCases[caseIndex].evidence.push(evidence);
            userCases[caseIndex].lastModified = new Date().toISOString();
            localStorage.setItem('userCases', JSON.stringify(userCases));
            
            showAlert('help', '✅ Evidence added successfully');
            modal.remove();
            if (document.getElementById('cases-modal') && !document.getElementById('cases-modal').classList.contains('hidden')) {
                loadUserCases();
            }
        };
        reader.readAsDataURL(file);
    } else {
        userCases[caseIndex].evidence.push(evidence);
        userCases[caseIndex].lastModified = new Date().toISOString();
        localStorage.setItem('userCases', JSON.stringify(userCases));
        
        showAlert('help', '✅ Evidence added successfully');
        modal.remove();
        if (document.getElementById('cases-modal') && !document.getElementById('cases-modal').classList.contains('hidden')) {
            loadUserCases();
        }
    }
}

// Toggle case status
function toggleCaseStatus(caseId) {
    const caseIndex = userCases.findIndex(c => c.id === caseId);
    if (caseIndex === -1) return;
    
    const currentCase = userCases[caseIndex];
    const newStatus = currentCase.status === 'Private' ? 'Public' : 'Private';
    
    userCases[caseIndex].status = newStatus;
    userCases[caseIndex].lastModified = new Date().toISOString();
    localStorage.setItem('userCases', JSON.stringify(userCases));
    
    // Update server with status change
    const updateData = {
        id: caseId,
        status: newStatus
    };
    
    if (newStatus === 'Public') {
        updateData.caseData = {
            id: currentCase.id,
            type: currentCase.type,
            severity: currentCase.severity,
            timestamp: currentCase.timestamp,
            location: {
                area: currentCase.location.address.split(',')[0]
            },
            evidenceCount: currentCase.evidence.length,
            evidence: currentCase.evidence
        };
    } else {
        updateData.minimalData = {
            id: currentCase.id,
            type: currentCase.type,
            timestamp: currentCase.timestamp,
            location: {
                area: currentCase.location.address.split(',')[0]
            },
            status: 'minimal'
        };
    }
    
    fetch('/api/update-case-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
    }).catch(err => console.log('Failed to update server:', err));
    
    showAlert('help', `✅ Case is now ${newStatus.toLowerCase()}`);
    loadUserCases();
}

// Share public case with server
function sharePublicCase(caseData) {
    const publicCaseData = {
        id: caseData.id,
        type: caseData.type,
        severity: caseData.severity,
        timestamp: caseData.timestamp,
        location: {
            area: caseData.location.address.split(',')[0]
        },
        evidenceCount: caseData.evidence.length,
        evidence: caseData.evidence
    };
    
    fetch('/api/public-cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(publicCaseData)
    }).catch(err => console.log('Failed to share case:', err));
}

// View case details
function viewCaseDetails(caseId) {
    const caseData = userCases.find(c => c.id === caseId);
    if (!caseData) return;
    
    const evidenceHtml = caseData.evidence.length > 0 ? 
        caseData.evidence.map(ev => `
            <div class="ai-insight" style="margin: 0.5rem 0;">
                <h5>📎 ${ev.type.charAt(0).toUpperCase() + ev.type.slice(1)} Evidence</h5>
                <p><strong>Description:</strong> ${ev.description}</p>
                <p><strong>Added:</strong> ${new Date(ev.timestamp).toLocaleString()}</p>
                ${ev.fileName ? `<p><strong>File:</strong> ${ev.fileName} (${(ev.fileSize/1024).toFixed(1)}KB)</p>` : ''}
                ${ev.fileData && ev.fileData.startsWith('data:image') ? `<img src="${ev.fileData}" style="max-width: 200px; max-height: 150px; border-radius: 8px; margin-top: 0.5rem;">` : ''}
            </div>
        `).join('') : 
        '<div class="ai-insight">No evidence added yet</div>';
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <div class="modal-header">
                <h2>📋 Case Details: ${caseData.id}</h2>
                <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
            </div>
            <div class="ai-insight">
                <h4>Basic Information</h4>
                <p><strong>Type:</strong> ${caseData.type}</p>
                <p><strong>Description:</strong> ${caseData.description}</p>
                <p><strong>Severity:</strong> ${caseData.severity}</p>
                <p><strong>Status:</strong> <span style="color: ${caseData.status === 'Private' ? '#f59e0b' : '#10b981'}">${caseData.status === 'Private' ? '🔒' : '🌐'} ${caseData.status}</span></p>
                <p><strong>Location:</strong> ${caseData.location.address}</p>
                <p><strong>Created:</strong> ${new Date(caseData.timestamp).toLocaleString()}</p>
                <p><strong>Last Modified:</strong> ${new Date(caseData.lastModified).toLocaleString()}</p>
            </div>
            <div class="ai-insight">
                <h4>Evidence (${caseData.evidence.length} items)</h4>
                ${evidenceHtml}
            </div>
            <div class="form-actions">
                <button onclick="addEvidenceToCase('${caseId}'); this.closest('.modal').remove();">Add Evidence</button>
                <button onclick="exportCase('${caseId}')">Export Case</button>
                <button onclick="this.closest('.modal').remove()">Close</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

// Export case
function exportCase(caseId) {
    const caseData = userCases.find(c => c.id === caseId);
    if (caseData) {
        const dataStr = JSON.stringify(caseData, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${caseId}.json`;
        link.click();
        showAlert('help', '💾 Case exported successfully');
    }
}

// Delete case
function deleteCase(caseId) {
    if (confirm('Are you sure you want to delete this case? This action cannot be undone.')) {
        userCases = userCases.filter(c => c.id !== caseId);
        localStorage.setItem('userCases', JSON.stringify(userCases));
        showAlert('help', '✅ Case deleted');
        loadUserCases();
    }
}

// Load user cases
function loadUserCases() {
    const casesList = document.getElementById('user-cases-list');
    if (!casesList) return;
    
    if (userCases.length === 0) {
        casesList.innerHTML = '<div class="ai-insight">No cases found. Report an incident to create your first case.</div>';
        return;
    }
    
    const sortedCases = [...userCases].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    casesList.innerHTML = sortedCases.map(caseData => {
        const isPrivate = caseData.status === 'Private';
        const statusColor = isPrivate ? '#f59e0b' : '#10b981';
        const statusIcon = isPrivate ? '🔒' : '🌐';
        
        return `
            <div class="ai-insight">
                <h4>📋 ${caseData.id}</h4>
                <p><strong>Type:</strong> ${caseData.type}</p>
                <p><strong>Severity:</strong> ${caseData.severity}</p>
                <p><strong>Status:</strong> <span style="color: ${statusColor}">${statusIcon} ${caseData.status}</span></p>
                <p><strong>Evidence:</strong> ${caseData.evidence.length} items</p>
                <p><strong>Created:</strong> ${new Date(caseData.timestamp).toLocaleString()}</p>
                <div style="margin-top: 1rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
                    <button onclick="viewCaseDetails('${caseData.id}')" style="padding: 0.5rem 1rem; background: #6366f1; color: white; border: none; border-radius: 8px; cursor: pointer;">🔍 View</button>
                    <button onclick="toggleCaseStatus('${caseData.id}')" style="padding: 0.5rem 1rem; background: ${isPrivate ? '#10b981' : '#f59e0b'}; color: white; border: none; border-radius: 8px; cursor: pointer;">${isPrivate ? '🌐 Make Public' : '🔒 Make Private'}</button>
                    <button onclick="addEvidenceToCase('${caseData.id}')" style="padding: 0.5rem 1rem; background: #8b5cf6; color: white; border: none; border-radius: 8px; cursor: pointer;">📎 Add Evidence</button>
                    <button onclick="exportCase('${caseData.id}')" style="padding: 0.5rem 1rem; background: #f59e0b; color: white; border: none; border-radius: 8px; cursor: pointer;">💾 Export</button>
                    <button onclick="deleteCase('${caseData.id}')" style="padding: 0.5rem 1rem; background: #ef4444; color: white; border: none; border-radius: 8px; cursor: pointer;">🗑️ Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

// Open cases modal
function openCasesModal() {
    document.getElementById('cases-modal').classList.remove('hidden');
    loadUserCases();
}

function closeCasesModal() {
    document.getElementById('cases-modal').classList.add('hidden');
}

// Get public case info (for other users)
function getPublicCaseInfo(caseId) {
    const caseData = userCases.find(c => c.id === caseId);
    if (!caseData || caseData.status === 'Private') {
        return null;
    }
    
    // Return only basic public info
    return {
        id: caseData.id,
        type: caseData.type,
        severity: caseData.severity,
        timestamp: caseData.timestamp,
        location: {
            area: caseData.location.address.split(',')[0] // Only general area
        },
        evidenceCount: caseData.evidence.length
    };
}

// Open public cases modal
function openPublicCasesModal() {
    document.getElementById('public-cases-modal').classList.remove('hidden');
    loadPublicCases();
}

function closePublicCasesModal() {
    document.getElementById('public-cases-modal').classList.add('hidden');
}

// Load all public cases
function loadPublicCases() {
    const publicCasesList = document.getElementById('public-cases-list');
    if (!publicCasesList) return;
    
    publicCasesList.innerHTML = '<div class="ai-insight">Loading public cases...</div>';
    
    // Get public cases from server and local storage
    Promise.all([
        fetch('/api/public-cases').then(r => r.json()).catch(() => []),
        getLocalPublicCases()
    ]).then(([serverCases, localCases]) => {
        const allPublicCases = [...serverCases, ...localCases];
        
        if (allPublicCases.length === 0) {
            publicCasesList.innerHTML = '<div class="ai-insight">No community cases found.</div>';
            return;
        }
        
        const sortedCases = allPublicCases.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        publicCasesList.innerHTML = sortedCases.map(caseData => {
            const isMinimal = caseData.status === 'minimal';
            const icon = isMinimal ? '🔒' : '🌐';
            const statusText = isMinimal ? 'Private (Limited Info)' : 'Public';
            
            return `
                <div class="ai-insight">
                    <h4>${icon} ${caseData.id}</h4>
                    <p><strong>Type:</strong> ${caseData.type}</p>
                    ${!isMinimal ? `<p><strong>Severity:</strong> ${caseData.severity}</p>` : ''}
                    <p><strong>Area:</strong> ${caseData.location ? caseData.location.area : 'Unknown'}</p>
                    ${!isMinimal ? `<p><strong>Evidence:</strong> ${caseData.evidenceCount || 0} items` : ''}
                    <p><strong>Status:</strong> ${statusText}</p>
                    <p><strong>Reported:</strong> ${new Date(caseData.timestamp).toLocaleString()}</p>
                    ${!isMinimal ? `<div style="margin-top: 1rem;"><button onclick="viewPublicCaseDetails('${caseData.id}')" style="padding: 0.5rem 1rem; background: #6366f1; color: white; border: none; border-radius: 8px; cursor: pointer;">🔍 View Details</button></div>` : '<p style="font-size: 0.85rem; color: rgba(255,255,255,0.7); margin-top: 1rem;">Limited information - case is private</p>'}
                </div>
            `;
        }).join('');
    });
}

// Get local public cases
function getLocalPublicCases() {
    const localPublicCases = userCases.filter(c => c.status === 'Public').map(caseData => ({
        id: caseData.id,
        type: caseData.type,
        severity: caseData.severity,
        timestamp: caseData.timestamp,
        location: {
            area: caseData.location.address.split(',')[0]
        },
        evidenceCount: caseData.evidence.length,
        evidence: caseData.evidence
    }));
    
    return localPublicCases;
}

// Search public case
function searchPublicCase() {
    const searchInput = document.getElementById('public-case-search');
    const caseId = searchInput.value.trim();
    
    if (!caseId) {
        showAlert('danger', '❌ Please enter a case ID');
        return;
    }
    
    const publicInfo = getPublicCaseInfo(caseId);
    const resultsDiv = document.getElementById('public-cases-list');
    
    if (publicInfo) {
        resultsDiv.innerHTML = `
            <div class="ai-insight">
                <h4>🌐 Found: ${publicInfo.id}</h4>
                <p><strong>Type:</strong> ${publicInfo.type}</p>
                <p><strong>Severity:</strong> ${publicInfo.severity}</p>
                <p><strong>Area:</strong> ${publicInfo.location.area}</p>
                <p><strong>Evidence:</strong> ${publicInfo.evidenceCount} items</p>
                <p><strong>Reported:</strong> ${new Date(publicInfo.timestamp).toLocaleString()}</p>
                <div style="margin-top: 1rem;">
                    <button onclick="viewPublicCaseDetails('${publicInfo.id}')" style="padding: 0.5rem 1rem; background: #6366f1; color: white; border: none; border-radius: 8px; cursor: pointer;">🔍 View Details</button>
                    <button onclick="loadPublicCases()" style="padding: 0.5rem 1rem; background: #6b7280; color: white; border: none; border-radius: 8px; cursor: pointer; margin-left: 0.5rem;">← Back to All</button>
                </div>
            </div>
        `;
    } else {
        resultsDiv.innerHTML = `
            <div class="ai-insight">
                <h4>❌ Case Not Found</h4>
                <p>Case "${caseId}" was not found or is private.</p>
                <button onclick="loadPublicCases()" style="padding: 0.5rem 1rem; background: #6366f1; color: white; border: none; border-radius: 8px; cursor: pointer; margin-top: 1rem;">← Back to All Cases</button>
            </div>
        `;
    }
    
    searchInput.value = '';
}

// View public case details
function viewPublicCaseDetails(caseId) {
    // First check local cases
    const localInfo = getPublicCaseInfo(caseId);
    if (localInfo) {
        showCaseDetailsModal(localInfo, true);
        return;
    }
    
    // Then check server cases
    fetch('/api/public-cases')
        .then(r => r.json())
        .then(serverCases => {
            const serverCase = serverCases.find(c => c.id === caseId);
            if (serverCase && serverCase.status !== 'minimal') {
                showCaseDetailsModal(serverCase, true);
            } else {
                showAlert('danger', '❌ Case not found or private');
            }
        })
        .catch(() => showAlert('danger', '❌ Case not found or private'));
}

function showCaseDetailsModal(caseInfo, isPublic) {
    const evidenceHtml = caseInfo.evidence && caseInfo.evidence.length > 0 ? 
        caseInfo.evidence.map(ev => `
            <div class="ai-insight" style="margin: 0.5rem 0;">
                <h5>📎 ${(ev.type || 'Unknown').charAt(0).toUpperCase() + (ev.type || 'unknown').slice(1)} Evidence</h5>
                <p><strong>Description:</strong> ${ev.description || 'No description'}</p>
                <p><strong>Added:</strong> ${ev.timestamp ? new Date(ev.timestamp).toLocaleString() : 'Unknown date'}</p>
                ${ev.fileName ? `<p><strong>File:</strong> ${ev.fileName}</p>` : ''}
                ${ev.fileData && ev.fileData.startsWith('data:image') ? `<img src="${ev.fileData}" style="max-width: 200px; max-height: 150px; border-radius: 8px; margin-top: 0.5rem;">` : ''}
            </div>
        `).join('') : 
        '<div class="ai-insight">No evidence available</div>';
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <div class="modal-header">
                <h2>🌐 Public Case: ${caseInfo.id}</h2>
                <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
            </div>
            <div class="ai-insight">
                <h4>Case Information</h4>
                <p><strong>Type:</strong> ${caseInfo.type}</p>
                <p><strong>Severity:</strong> ${caseInfo.severity}</p>
                <p><strong>General Area:</strong> ${caseInfo.location.area}</p>
                <p><strong>Reported:</strong> ${new Date(caseInfo.timestamp).toLocaleString()}</p>
            </div>
            <div class="ai-insight">
                <h4>Evidence (${caseInfo.evidenceCount || 0} items)</h4>
                ${evidenceHtml}
            </div>
            <div class="form-actions">
                <button onclick="this.closest('.modal').remove()">Close</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}