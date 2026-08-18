// app.js - Appointment Calendar Logic & API Integration

document.addEventListener('DOMContentLoaded', () => {
    // --- Application State ---
    let appointments = [];
    let currentDate = new Date(); // Currently displayed month/year
    let selectedDateStr = formatDateKey(new Date()); // Currently clicked day for detail view
    let searchQuery = '';
    let categoryFilter = 'ALL';
    let statusFilter = 'ALL';

    // --- DOM Element References ---
    const calendarDaysGrid = document.getElementById('calendarDaysGrid');
    const currentMonthYearEl = document.getElementById('currentMonthYear');
    const prevMonthBtn = document.getElementById('prevMonthBtn');
    const nextMonthBtn = document.getElementById('nextMonthBtn');
    const todayBtn = document.getElementById('todayBtn');
    const searchInput = document.getElementById('searchInput');
    const categoryFilterSelect = document.getElementById('categoryFilter');
    const statusFilterSelect = document.getElementById('statusFilter');

    // Stats
    const statTotalEl = document.getElementById('statTotal');
    const statUpcomingEl = document.getElementById('statUpcoming');
    const statCompletedEl = document.getElementById('statCompleted');
    const statHighPriorityEl = document.getElementById('statHighPriority');

    // Drawer Elements
    const drawerBackdrop = document.getElementById('drawerBackdrop');
    const dateDetailDrawer = document.getElementById('dateDetailDrawer');
    const drawerDateTitle = document.getElementById('drawerDateTitle');
    const drawerSubTitle = document.getElementById('drawerSubTitle');
    const drawerAppointmentsList = document.getElementById('drawerAppointmentsList');
    const closeDrawerBtn = document.getElementById('closeDrawerBtn');
    const addAptForSelectedDateBtn = document.getElementById('addAptForSelectedDateBtn');

    // Modal Elements
    const aptModalBackdrop = document.getElementById('aptModalBackdrop');
    const modalTitle = document.getElementById('modalTitle');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelModalBtn = document.getElementById('cancelModalBtn');
    const openNewAptBtn = document.getElementById('openNewAptBtn');
    const aptForm = document.getElementById('aptForm');

    // Form inputs
    const aptIdInput = document.getElementById('aptIdInput');
    const aptTitleInput = document.getElementById('aptTitleInput');
    const aptCategoryInput = document.getElementById('aptCategoryInput');
    const aptDateInput = document.getElementById('aptDateInput');
    const aptStartTimeInput = document.getElementById('aptStartTimeInput');
    const aptEndTimeInput = document.getElementById('aptEndTimeInput');
    const aptClientNameInput = document.getElementById('aptClientNameInput');
    const aptClientContactInput = document.getElementById('aptClientContactInput');
    const aptPriorityInput = document.getElementById('aptPriorityInput');
    const aptStatusInput = document.getElementById('aptStatusInput');
    const aptLocationInput = document.getElementById('aptLocationInput');
    const aptNotesInput = document.getElementById('aptNotesInput');
    const aptSyncGoogleCheckbox = document.getElementById('aptSyncGoogleCheckbox');

    // Actions & Theme
    const fetchApiDataBtn = document.getElementById('fetchApiDataBtn');
    const resetDataBtn = document.getElementById('resetDataBtn');
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const themeIcon = document.getElementById('themeIcon');
    const themeLabel = document.getElementById('themeLabel');
    const toastContainer = document.getElementById('toastContainer');

    // Google Integration Elements
    const googleStatusWrapper = document.getElementById('googleStatusWrapper');
    const googleStatusPill = document.getElementById('googleStatusPill');
    const googleStatusText = document.getElementById('googleStatusText');
    const googleConnectBtn = document.getElementById('googleConnectBtn');
    const googleSyncBtn = document.getElementById('googleSyncBtn');
    const googleDisconnectBtn = document.getElementById('googleDisconnectBtn');

    // --- Initialization ---
    initTheme();
    loadAppointments();
    checkGoogleAuthStatus();

    // --- Event Listeners ---
    if (googleConnectBtn) googleConnectBtn.addEventListener('click', connectGoogleAccount);
    if (googleSyncBtn) googleSyncBtn.addEventListener('click', () => syncGoogleCalendar(true));
    if (googleDisconnectBtn) googleDisconnectBtn.addEventListener('click', disconnectGoogleAccount);
    prevMonthBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });

    nextMonthBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });

    todayBtn.addEventListener('click', () => {
        currentDate = new Date();
        renderCalendar();
    });

    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        renderCalendar();
        if (dateDetailDrawer.classList.contains('active')) {
            renderDrawerContent(selectedDateStr);
        }
    });

    categoryFilterSelect.addEventListener('change', (e) => {
        categoryFilter = e.target.value;
        renderCalendar();
        if (dateDetailDrawer.classList.contains('active')) {
            renderDrawerContent(selectedDateStr);
        }
    });

    statusFilterSelect.addEventListener('change', (e) => {
        statusFilter = e.target.value;
        renderCalendar();
        if (dateDetailDrawer.classList.contains('active')) {
            renderDrawerContent(selectedDateStr);
        }
    });

    closeDrawerBtn.addEventListener('click', closeDrawer);
    drawerBackdrop.addEventListener('click', closeDrawer);

    addAptForSelectedDateBtn.addEventListener('click', () => {
        openAptModal(null, selectedDateStr);
    });

    openNewAptBtn.addEventListener('click', () => {
        openAptModal(null, selectedDateStr);
    });

    closeModalBtn.addEventListener('click', closeModal);
    cancelModalBtn.addEventListener('click', closeModal);
    aptModalBackdrop.addEventListener('click', (e) => {
        if (e.target === aptModalBackdrop) closeModal();
    });

    aptForm.addEventListener('submit', handleFormSubmit);

    if (fetchApiDataBtn) {
        fetchApiDataBtn.addEventListener('click', () => {
            fetchLiveApiAppointments(true);
        });
    }

    if (resetDataBtn) {
        resetDataBtn.addEventListener('click', () => {
            if (confirm('Reset appointments to original sample demo data?')) {
                appointments = getSampleAppointments();
                saveAppointmentsToStorage();
                renderCalendar();
                updateStats();
                if (dateDetailDrawer.classList.contains('active')) {
                    renderDrawerContent(selectedDateStr);
                }
                showToast('Reset sample appointment data successfully!', 'success');
            }
        });
    }

    themeToggleBtn.addEventListener('click', toggleTheme);

    // --- Helper Functions ---
    function formatDateKey(dateObj) {
        const year = dateObj.getFullYear();
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    function formatHumanDate(dateStr) {
        if (!dateStr) return '';
        const [year, month, day] = dateStr.split('-').map(Number);
        const dateObj = new Date(year, month - 1, day);
        return dateObj.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    function capitalize(str) {
        if (!str) return '';
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    function addMinutesToTime(timeStr, minutesToAdd) {
        const [h, m] = timeStr.split(':').map(Number);
        const totalMinutes = h * 60 + m + (minutesToAdd || 30);
        const newH = Math.floor(totalMinutes / 60) % 24;
        const newM = totalMinutes % 60;
        return `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
    }

    // --- Data Loading & API Integration ---
    function loadAppointments() {
        // Try to fetch live API data on startup
        fetchLiveApiAppointments(false);
    }

    function fetchLiveApiAppointments(isUserAction = false) {
        if (isUserAction && fetchApiDataBtn) {
            fetchApiDataBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Syncing...`;
        }

        const url = 'http://localhost:8800/auth/api/appointment/client/f6ac7724-4634-48bf-a5bb-7acb5902c09e/user?user_id=f78cb891-1ba0-4f54-9e94-d0e428d65073&page=1&limit=100';

        fetch(url, {
            method: 'GET',
            headers: {
                'Accept': 'application/json, text/plain, */*',
                'Accept-Language': 'en-GB,en-US;q=0.9,en;q=0.8,mr;q=0.7',
                'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoiZjc4Y2I4OTEtMWJhMC00ZjU0LTllOTQtZDBlNDI4ZDY1MDczIiwidXNlcl90eXBlIjoiU3VwZXIgQWRtaW4iLCJjbGllbnRzIjp7fSwidG9rZW5fdmVyc2lvbiI6OSwiaWF0IjoxNzg2OTYzNDU2LCJleHAiOjE3ODczOTU0NTZ9.5s3tb0Ax0VJwJsKuw8tqWM_gF1Quq9Z98H1LiAkwetE',
                'Connection': 'keep-alive',
                'Origin': 'https://dev.boardview.me',
                'Referer': 'https://dev.boardview.me/',
                'Sec-Fetch-Dest': 'empty',
                'Sec-Fetch-Mode': 'cors',
                'Sec-Fetch-Site': 'cross-site',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/151.0.0.0 Safari/537.36',
                'sec-ch-ua': '"Not=A?Brand";v="99", "Google Chrome";v="151", "Chromium";v="151"',
                'sec-ch-ua-mobile': '?0',
                'sec-ch-ua-platform': '"Windows"'
            }
        })
            .then(res => {
                if (!res.ok) throw new Error(`HTTP error ${res.status}`);
                return res.json();
            })
            .then(responsePayload => {
                const rawList = Array.isArray(responsePayload) ? responsePayload : (responsePayload && Array.isArray(responsePayload.data) ? responsePayload.data : null);

                if (rawList && rawList.length > 0) {
                    appointments = rawList.map(transformApiItem);
                    saveAppointmentsToStorage();
                    
                    // Auto switch calendar view to the month of the appointments
                    const firstAptDate = appointments.find(a => a.date);
                    if (firstAptDate) {
                        const [y, m] = firstAptDate.date.split('-').map(Number);
                        currentDate = new Date(y, m - 1, 1);
                    }

                    renderCalendar();
                    updateStats();

                    if (dateDetailDrawer.classList.contains('active')) {
                        renderDrawerContent(selectedDateStr);
                    }

                    showToast(`Successfully loaded ${appointments.length} live appointments!`, 'success');
                } else {
                    showToast('No appointments returned from the live API.', 'info');
                }
            })
            .catch(err => {
                console.error('Error fetching API appointments:', err);
                showToast('Failed to retrieve live appointments. Using local cache.', 'error');
                
                // Fallback to local storage if API fails
                const stored = localStorage.getItem('appointment_calendar_data');
                if (stored) {
                    try {
                        appointments = JSON.parse(stored);
                    } catch (e) {
                        appointments = getSampleAppointments();
                    }
                } else {
                    appointments = getSampleAppointments();
                }
                renderCalendar();
                updateStats();
            })
            .finally(() => {
                if (fetchApiDataBtn) {
                    fetchApiDataBtn.innerHTML = `<i class="fa-solid fa-cloud-arrow-down"></i> Sync Live API`;
                }
            });
    }

    // --- Google Calendar API Functions ---
    function checkGoogleAuthStatus() {
        const url = '/api/google-auth/status';
        fetch(url)
            .then(res => res.json())
            .then(resData => {
                const isConnected = resData.data && resData.data.connected;
                if (isConnected) {
                    if (googleStatusPill) googleStatusPill.className = 'google-status-pill connected';
                    if (googleStatusText) googleStatusText.textContent = resData.data.email || 'Google Connected';
                    if (googleConnectBtn) googleConnectBtn.style.display = 'none';
                    if (googleSyncBtn) googleSyncBtn.style.display = 'inline-flex';
                    if (googleDisconnectBtn) googleDisconnectBtn.style.display = 'inline-flex';
                } else {
                    if (googleStatusPill) googleStatusPill.className = 'google-status-pill disconnected';
                    if (googleStatusText) googleStatusText.textContent = 'Not Connected';
                    if (googleConnectBtn) googleConnectBtn.style.display = 'inline-flex';
                    if (googleSyncBtn) googleSyncBtn.style.display = 'none';
                    if (googleDisconnectBtn) googleDisconnectBtn.style.display = 'none';
                }
            })
            .catch(err => {
                console.warn('Google auth status check failed:', err);
                if (googleStatusPill) googleStatusPill.className = 'google-status-pill disconnected';
                if (googleStatusText) googleStatusText.textContent = 'Not Connected';
                if (googleConnectBtn) googleConnectBtn.style.display = 'inline-flex';
                if (googleSyncBtn) googleSyncBtn.style.display = 'none';
                if (googleDisconnectBtn) googleDisconnectBtn.style.display = 'none';
            });
    }

    function connectGoogleAccount() {
        showToast('Fetching Google Authorization URL...', 'info');
        const url = '/api/google-auth/url';
        fetch(url)
            .then(res => res.json())
            .then(resData => {
                const authUrl = resData.auth_url || (resData.data && resData.data.auth_url);
                if (authUrl) {
                    showToast('Opening Google Authorization window...', 'info');
                    window.open(authUrl, '_blank', 'width=600,height=700');
                } else {
                    showToast(resData.message || 'Failed to get Google Auth URL', 'info');
                }
            })
            .catch(err => {
                console.error('Error connecting Google account:', err);
                showToast('Failed to connect Google account.', 'info');
            });
    }

    function syncGoogleCalendar(isUserAction = true) {
        if (isUserAction && googleSyncBtn) {
            googleSyncBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> <span>Syncing...</span>`;
        }

        const url = '/api/google-calendar/sync';
        fetch(url, {
            method: 'POST'
        })
            .then(res => res.json())
            .then(resData => {
                if (resData.success !== false) {
                    showToast(resData.message || 'Google Calendar meetings synced!', 'success');
                    fetchLiveApiAppointments(false);
                } else {
                    showToast(resData.message || 'Google Calendar sync error', 'info');
                }
            })
            .catch(err => {
                console.error('Error syncing Google Calendar:', err);
                showToast('Failed to sync Google Calendar.', 'info');
            })
            .finally(() => {
                if (googleSyncBtn) {
                    googleSyncBtn.innerHTML = `<i class="fa-solid fa-arrows-rotate"></i> <span>Sync Google</span>`;
                }
            });
    }

    function pushAppointmentToGoogle(appointmentId) {
        if (!appointmentId) return;
        showToast('Pushing appointment to Google Calendar...', 'info');
        const url = `/api/google-calendar/push/${appointmentId}`;
        fetch(url, {
            method: 'POST'
        })
            .then(res => res.json())
            .then(resData => {
                if (resData.success !== false) {
                    showToast('Successfully synced appointment to Google Calendar!', 'success');
                    fetchLiveApiAppointments(false);
                } else {
                    showToast(resData.message || 'Failed to push to Google Calendar', 'info');
                }
            })
            .catch(err => {
                console.error('Error pushing appointment to Google:', err);
                showToast('Error pushing appointment to Google Calendar.', 'info');
            });
    }

    // Connect local disconnectGoogleAccount to active platform API
    function disconnectGoogleAccount() {
        if (!confirm('Are you sure you want to disconnect your Google Account?')) return;
        const url = '/api/google-auth/disconnect';
        fetch(url, {
            method: 'POST'
        })
            .then(res => res.json())
            .then(resData => {
                showToast('Disconnected Google Account successfully.', 'success');
                checkGoogleAuthStatus();
            })
            .catch(err => {
                console.error('Error disconnecting Google account:', err);
                showToast('Failed to disconnect Google account.', 'info');
            });
    }

    // Transform raw API appointment object into UI schema
    function transformApiItem(item) {
        let title = item.reason || (item.appointment_agenda && item.appointment_agenda[0]?.description) || '30 Minute Consultation';
        let category = item.location_name ? capitalize(item.location_name) : 'Consultation';
        
        let dateStr = item.date;
        let startTime = '10:00';
        if (item.time) {
            const dt = new Date(item.time);
            if (!isNaN(dt.getTime())) {
                if (!dateStr) dateStr = dt.toISOString().split('T')[0];
                const hrs = String(dt.getHours()).padStart(2, '0');
                const mins = String(dt.getMinutes()).padStart(2, '0');
                startTime = `${hrs}:${mins}`;
            }
        }
        
        let duration = item.duration || 30;
        let endTime = addMinutesToTime(startTime, duration);
        
        let clientName = 'Participant';
        if (item.organizer && (item.organizer.first_name || item.organizer.last_name)) {
            clientName = `${item.organizer.first_name || ''} ${item.organizer.last_name || ''}`.trim();
        } else if (item.temporaryUser && (item.temporaryUser.first_name || item.temporaryUser.last_name)) {
            clientName = `${item.temporaryUser.first_name || ''} ${item.temporaryUser.last_name || ''}`.trim();
        } else if (item.participants && item.participants.length > 0 && item.participants[0].external_participant) {
            clientName = item.participants[0].external_participant;
        }

        let clientContact = item.organizer?.email || item.organizer?.phone || item.temporaryUser?.email || '';
        let priority = item.priority ? capitalize(item.priority) : 'Medium';
        let status = item.status ? capitalize(item.status) : 'Upcoming';
        let location = item.meeting_link || item.location_name || 'In Office';
        let notes = item.notes || (item.appointment_agenda && item.appointment_agenda.length > 0 ? item.appointment_agenda.map(a => a.description).filter(Boolean).join('. ') : '');
        
        // Google Event mapping
        let isGoogleEvent = item.source === 'google_calendar' || Boolean(item.google_event_id || item.google_resource_link);
        let isVirtual = Boolean(item.is_virtual || item.meeting_link || (item.location_name && item.location_name.toLowerCase().includes('google meet')));
        let meetingLink = item.meeting_link || (item.location_name && item.location_name.startsWith('http') ? item.location_name : null);
        let googleResourceLink = item.google_resource_link || null;
        let googleEventId = item.google_event_id || null;

        const categoryColors = {
            'Health & Medical': '#2563eb',
            'Business Meeting': '#7c3aed',
            'Consultation': '#059669',
            'Client Call': '#d97706',
            'Personal Maintenance': '#64748b',
            'Personal': '#ec4899',
            'Legal & Regulatory': '#e11d48',
            'In office': '#2563eb',
            'Online': '#7c3aed'
        };
        let color = isGoogleEvent ? '#4285f4' : (categoryColors[category] || '#2563eb');

        return {
            id: item.id || `apt-${Math.random().toString(36).substr(2, 9)}`,
            title,
            category,
            date: dateStr,
            startTime,
            endTime,
            clientName,
            clientContact,
            priority,
            status,
            location,
            notes,
            color,
            isGoogleEvent,
            isVirtual,
            meetingLink,
            googleResourceLink,
            googleEventId,
            source: item.source || (isGoogleEvent ? 'google_calendar' : 'system')
        };
    }

    function saveAppointmentsToStorage() {
        localStorage.setItem('appointment_calendar_data', JSON.stringify(appointments));
    }

     function getFilteredAppointments() {
        return appointments.filter(apt => {
            // Category filter
            if (categoryFilter !== 'ALL' && apt.category.toLowerCase() !== categoryFilter.toLowerCase()) return false;
            // Status filter
            if (statusFilter !== 'ALL' && apt.status.toLowerCase() !== statusFilter.toLowerCase()) return false;
            // Search query
            if (searchQuery) {
                const matchTitle = apt.title.toLowerCase().includes(searchQuery);
                const matchClient = apt.clientName && apt.clientName.toLowerCase().includes(searchQuery);
                const matchLocation = apt.location && apt.location.toLowerCase().includes(searchQuery);
                const matchNotes = apt.notes && apt.notes.toLowerCase().includes(searchQuery);
                if (!matchTitle && !matchClient && !matchLocation && !matchNotes) return false;
            }
            return true;
        });
    }

    // --- Calendar Generation ---
    function renderCalendar() {
        calendarDaysGrid.innerHTML = '';

        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        // Update Month Header text
        const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        currentMonthYearEl.textContent = monthName;

        // First day of current month (0 = Sun, 1 = Mon, ...)
        const firstDayIndex = new Date(year, month, 1).getDay();
        // Number of days in current month
        const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
        // Number of days in previous month
        const prevMonthLastDate = new Date(year, month, 0).getDate();

        const todayKey = formatDateKey(new Date());
        const filteredApts = getFilteredAppointments();

        // 1. Previous Month Overflow Days
        for (let i = firstDayIndex; i > 0; i--) {
            const prevDayNum = prevMonthLastDate - i + 1;
            const prevMonthDateObj = new Date(year, month - 1, prevDayNum);
            const dateStr = formatDateKey(prevMonthDateObj);
            
            const cell = createDayCell(prevDayNum, dateStr, true, false, filteredApts);
            calendarDaysGrid.appendChild(cell);
        }

        // 2. Current Month Days
        for (let dayNum = 1; dayNum <= totalDaysInMonth; dayNum++) {
            const dayDateObj = new Date(year, month, dayNum);
            const dateStr = formatDateKey(dayDateObj);
            const isToday = dateStr === todayKey;

            const cell = createDayCell(dayNum, dateStr, false, isToday, filteredApts);
            calendarDaysGrid.appendChild(cell);
        }

        // 3. Next Month Overflow Days to complete 35 or 42 grid cells
        const totalCellsRendered = firstDayIndex + totalDaysInMonth;
        const remainingCells = (totalCellsRendered > 35 ? 42 : 35) - totalCellsRendered;

        for (let nextDayNum = 1; nextDayNum <= remainingCells; nextDayNum++) {
            const nextMonthDateObj = new Date(year, month + 1, nextDayNum);
            const dateStr = formatDateKey(nextMonthDateObj);

            const cell = createDayCell(nextDayNum, dateStr, true, false, filteredApts);
            calendarDaysGrid.appendChild(cell);
        }
    }

    function createDayCell(dayNum, dateStr, isOtherMonth, isToday, allFilteredApts) {
        const cell = document.createElement('div');
        cell.className = `day-cell ${isOtherMonth ? 'other-month' : ''} ${isToday ? 'today' : ''}`;
        if (dateStr === selectedDateStr) cell.classList.add('selected');

        // Filter appointments for this specific date
        const dateApts = allFilteredApts.filter(apt => apt.date === dateStr);
        if (dateApts.length > 0) {
            cell.classList.add('has-appointments');
        }

        // Header inside cell
        const headerRow = document.createElement('div');
        headerRow.className = 'day-header-row';

        const dayNumSpan = document.createElement('span');
        dayNumSpan.className = 'day-number';
        dayNumSpan.textContent = dayNum;
        headerRow.appendChild(dayNumSpan);

        if (dateApts.length > 0) {
            const countBadge = document.createElement('span');
            countBadge.className = 'apt-count-badge';
            countBadge.textContent = `${dateApts.length} apt${dateApts.length > 1 ? 's' : ''}`;
            headerRow.appendChild(countBadge);
        }

        cell.appendChild(headerRow);

        // Preview list of appointments
        const aptsList = document.createElement('div');
        aptsList.className = 'day-appointments-list';

        // Sort by start time
        dateApts.sort((a, b) => a.startTime.localeCompare(b.startTime));

        // Render up to 3 previews
        const maxPreviews = 3;
        dateApts.slice(0, maxPreviews).forEach(apt => {
            const pill = document.createElement('div');
            pill.className = 'apt-pill';
            pill.style.borderLeftColor = apt.color || '#2563eb';

            const timeSpan = document.createElement('span');
            timeSpan.className = 'apt-pill-time';
            timeSpan.textContent = apt.startTime;

            const titleSpan = document.createElement('span');
            titleSpan.className = 'apt-pill-title';
            if (apt.isGoogleEvent) {
                titleSpan.innerHTML = `<i class="fa-brands fa-google text-google" style="font-size: 0.7rem; margin-right: 3px;"></i> ${escapeHtml(apt.title)}`;
            } else {
                titleSpan.textContent = apt.title;
            }

            const statusDot = document.createElement('div');
            statusDot.className = `apt-pill-status-dot ${apt.status.toLowerCase()}`;

            pill.appendChild(timeSpan);
            pill.appendChild(titleSpan);
            pill.appendChild(statusDot);
            aptsList.appendChild(pill);
        });

        cell.appendChild(aptsList);

        // Hover Add icon
        const addBtn = document.createElement('div');
        addBtn.className = 'cell-add-btn';
        addBtn.title = `Add Appointment for ${dateStr}`;
        addBtn.innerHTML = `<i class="fa-solid fa-plus"></i>`;
        addBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // prevent opening drawer when clicking fast add
            openAptModal(null, dateStr);
        });
        cell.appendChild(addBtn);

        // Cell Click Handler -> Open Date Details Drawer!
        cell.addEventListener('click', () => {
            openDateDrawer(dateStr);
        });

        return cell;
    }

    // --- Date Detail Drawer Functions ---
    function openDateDrawer(dateStr) {
        selectedDateStr = dateStr;
        renderCalendar(); // highlight selected date cell
        renderDrawerContent(dateStr);

        drawerBackdrop.classList.add('active');
        dateDetailDrawer.classList.add('active');
    }

    function closeDrawer() {
        drawerBackdrop.classList.remove('active');
        dateDetailDrawer.classList.remove('active');
    }

    function renderDrawerContent(dateStr) {
        drawerDateTitle.textContent = formatHumanDate(dateStr);

        const dateApts = getFilteredAppointments().filter(apt => apt.date === dateStr);
        dateApts.sort((a, b) => a.startTime.localeCompare(b.startTime));

        drawerSubTitle.textContent = `${dateApts.length} appointment${dateApts.length === 1 ? '' : 's'} scheduled`;
        drawerAppointmentsList.innerHTML = '';

        if (dateApts.length === 0) {
            drawerAppointmentsList.innerHTML = `
                <div class="no-apts-view">
                    <div class="no-apts-icon"><i class="fa-regular fa-calendar-xmark"></i></div>
                    <h3>No Appointments</h3>
                    <p style="margin-top: 0.5rem; font-size: 0.875rem;">There are no appointments scheduled for this date matching your filters.</p>
                </div>
            `;
            return;
        }

        dateApts.forEach(apt => {
            const card = document.createElement('div');
            card.className = 'detail-apt-card';

            const statusClass = apt.status.toLowerCase();

            card.innerHTML = `
                <div class="apt-card-top">
                    <div>
                        <div class="apt-card-title">${escapeHtml(apt.title)}</div>
                        <div class="apt-card-time">
                            <i class="fa-regular fa-clock"></i>
                            ${apt.startTime} - ${apt.endTime}
                        </div>
                    </div>
                    <span class="badge-tag badge-status ${statusClass}">
                        ${apt.status}
                    </span>
                </div>

                <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                    ${apt.isGoogleEvent ? `
                        <span class="badge-tag google-badge">
                            <i class="fa-brands fa-google"></i> Google Event
                        </span>
                    ` : ''}
                    <span class="badge-tag badge-category">
                        <i class="fa-solid fa-tag"></i> ${escapeHtml(apt.category)}
                    </span>
                    <span class="badge-tag" style="background: var(--bg-surface-hover); color: var(--text-secondary);">
                        Priority: ${apt.priority}
                    </span>
                </div>

                ${apt.isVirtual && apt.meetingLink ? `
                    <div class="apt-detail-row">
                        <a href="${escapeHtml(apt.meetingLink)}" target="_blank" rel="noopener noreferrer" class="btn-meet">
                            <i class="fa-solid fa-video"></i> Join Google Meet
                        </a>
                    </div>
                ` : ''}

                ${apt.googleResourceLink ? `
                    <div class="apt-detail-row">
                        <a href="${escapeHtml(apt.googleResourceLink)}" target="_blank" rel="noopener noreferrer" class="link-external">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i> View in Google Calendar ↗
                        </a>
                    </div>
                ` : ''}

                ${apt.clientName ? `
                    <div class="apt-detail-row">
                        <i class="fa-solid fa-user"></i>
                        <div>
                            <strong>${escapeHtml(apt.clientName)}</strong>
                            ${apt.clientContact ? `<div style="font-size:0.775rem; color:var(--text-muted);">${escapeHtml(apt.clientContact)}</div>` : ''}
                        </div>
                    </div>
                ` : ''}

                ${apt.location ? `
                    <div class="apt-detail-row">
                        <i class="fa-solid fa-location-dot"></i>
                        <div>
                            ${apt.location.startsWith('http') ? `<a href="${escapeHtml(apt.location)}" target="_blank" style="color:var(--accent-blue);">${escapeHtml(apt.location)}</a>` : escapeHtml(apt.location)}
                        </div>
                    </div>
                ` : ''}

                ${apt.notes ? `
                    <div class="apt-notes-box">
                        <strong>Notes:</strong> ${escapeHtml(apt.notes)}
                    </div>
                ` : ''}

                <div class="apt-card-actions">
                    ${!apt.isGoogleEvent ? `
                        <button class="btn btn-secondary btn-sm push-google-btn" data-id="${apt.id}">
                            <i class="fa-brands fa-google text-google"></i> Push to Google
                        </button>
                    ` : ''}
                    <button class="btn btn-secondary btn-sm toggle-status-btn" data-id="${apt.id}">
                        <i class="fa-solid ${apt.status === 'Completed' ? 'fa-arrow-rotate-left' : 'fa-check'}"></i>
                        ${apt.status === 'Completed' ? 'Mark Upcoming' : 'Mark Completed'}
                    </button>
                    <button class="btn btn-secondary btn-sm edit-apt-btn" data-id="${apt.id}">
                        <i class="fa-solid fa-pen"></i> Edit
                    </button>
                    <button class="btn btn-secondary btn-sm delete-apt-btn" data-id="${apt.id}" style="color: var(--accent-rose);">
                        <i class="fa-solid fa-trash"></i> Delete
                    </button>
                </div>
            `;

            // Action listeners inside drawer card
            const pushBtn = card.querySelector('.push-google-btn');
            if (pushBtn) {
                pushBtn.addEventListener('click', () => {
                    pushAppointmentToGoogle(apt.id);
                });
            }

            card.querySelector('.toggle-status-btn').addEventListener('click', () => {
                toggleAppointmentStatus(apt.id);
            });

            card.querySelector('.edit-apt-btn').addEventListener('click', () => {
                openAptModal(apt.id);
            });

            card.querySelector('.delete-apt-btn').addEventListener('click', () => {
                deleteAppointment(apt.id);
            });

            drawerAppointmentsList.appendChild(card);
        });
    }

    // --- Modal Functions ---
    function openAptModal(aptId = null, defaultDateStr = null) {
        aptForm.reset();
        
        if (aptId) {
            // Edit existing mode
            const apt = appointments.find(a => a.id === aptId);
            if (!apt) return;

            modalTitle.textContent = 'Edit Appointment Details';
            aptIdInput.value = apt.id;
            aptTitleInput.value = apt.title;
            aptCategoryInput.value = apt.category;
            aptDateInput.value = apt.date;
            aptStartTimeInput.value = apt.startTime;
            aptEndTimeInput.value = apt.endTime;
            aptClientNameInput.value = apt.clientName || '';
            aptClientContactInput.value = apt.clientContact || '';
            aptPriorityInput.value = apt.priority || 'Medium';
            aptStatusInput.value = apt.status || 'Upcoming';
            aptLocationInput.value = apt.location || '';
            aptNotesInput.value = apt.notes || '';
        } else {
            // New Appointment mode
            modalTitle.textContent = 'Schedule New Appointment';
            aptIdInput.value = '';
            aptDateInput.value = defaultDateStr || selectedDateStr || formatDateKey(new Date());
            aptStartTimeInput.value = '10:00';
            aptEndTimeInput.value = '11:00';
            aptPriorityInput.value = 'Medium';
            aptStatusInput.value = 'Upcoming';
        }

        aptModalBackdrop.classList.add('active');
    }

    function closeModal() {
        aptModalBackdrop.classList.remove('active');
    }

    function handleFormSubmit(e) {
        e.preventDefault();

        const id = aptIdInput.value || `apt-${Date.now()}`;
        const title = aptTitleInput.value.trim();
        const category = aptCategoryInput.value;
        const date = aptDateInput.value;
        const startTime = aptStartTimeInput.value;
        const endTime = aptEndTimeInput.value;
        const clientName = aptClientNameInput.value.trim();
        const clientContact = aptClientContactInput.value.trim();
        const priority = aptPriorityInput.value;
        const status = aptStatusInput.value;
        const location = aptLocationInput.value.trim();
        const notes = aptNotesInput.value.trim();

        const categoryColors = {
            'Health & Medical': '#2563eb',
            'Business Meeting': '#7c3aed',
            'Consultation': '#059669',
            'Client Call': '#d97706',
            'Personal Maintenance': '#64748b',
            'Personal': '#ec4899',
            'Legal & Regulatory': '#e11d48',
            'In office': '#2563eb',
            'Online': '#7c3aed'
        };
        const color = categoryColors[category] || '#2563eb';

        const aptData = {
            id,
            title,
            category,
            date,
            startTime,
            endTime,
            clientName,
            clientContact,
            priority,
            status,
            location,
            notes,
            color
        };

        const existingIndex = appointments.findIndex(a => a.id === id);
        if (existingIndex >= 0) {
            appointments[existingIndex] = aptData;
            showToast('Appointment updated successfully!', 'success');
        } else {
            appointments.push(aptData);
            showToast('Appointment created successfully!', 'success');
            if (aptSyncGoogleCheckbox && aptSyncGoogleCheckbox.checked) {
                pushAppointmentToGoogle(id);
            }
        }

        saveAppointmentsToStorage();
        closeModal();
        renderCalendar();
        updateStats();

        // If drawer is active for this date, re-render drawer
        if (dateDetailDrawer.classList.contains('active')) {
            openDateDrawer(date);
        }
    }

    function deleteAppointment(aptId) {
        if (!confirm('Are you sure you want to delete this appointment?')) return;

        appointments = appointments.filter(a => a.id !== aptId);
        saveAppointmentsToStorage();
        renderCalendar();
        updateStats();

        if (dateDetailDrawer.classList.contains('active')) {
            renderDrawerContent(selectedDateStr);
        }

        showToast('Appointment deleted.', 'info');
    }

    function toggleAppointmentStatus(aptId) {
        const apt = appointments.find(a => a.id === aptId);
        if (apt) {
            apt.status = (apt.status === 'Completed' || apt.status === 'Expired') ? 'Upcoming' : 'Completed';
            saveAppointmentsToStorage();
            renderCalendar();
            updateStats();

            if (dateDetailDrawer.classList.contains('active')) {
                renderDrawerContent(selectedDateStr);
            }

            showToast(`Status updated to ${apt.status}`, 'success');
        }
    }

    // --- Statistics Counter ---
    function updateStats() {
        statTotalEl.textContent = appointments.length;
        statUpcomingEl.textContent = appointments.filter(a => a.status.toLowerCase() === 'upcoming' || a.status.toLowerCase() === 'scheduled').length;
        statCompletedEl.textContent = appointments.filter(a => a.status.toLowerCase() === 'completed').length;
        statHighPriorityEl.textContent = appointments.filter(a => a.priority.toLowerCase() === 'high').length;
    }

    // --- Theme Control ---
    function initTheme() {
        const savedTheme = localStorage.getItem('calendar_app_theme') || 'light';
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-theme');
            themeIcon.className = 'fa-solid fa-moon';
            themeLabel.textContent = 'Dark Mode';
        } else {
            document.body.classList.remove('dark-theme');
            themeIcon.className = 'fa-solid fa-sun';
            themeLabel.textContent = 'Light Mode';
        }
    }

    function toggleTheme() {
        document.body.classList.toggle('dark-theme');
        const isDark = document.body.classList.contains('dark-theme');
        
        themeIcon.className = isDark ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
        themeLabel.textContent = isDark ? 'Dark Mode' : 'Light Mode';

        localStorage.setItem('calendar_app_theme', isDark ? 'dark' : 'light');
    }

    // --- Toast Notifications ---
    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = 'toast';
        
        const iconClass = type === 'success' ? 'fa-circle-check' : 'fa-circle-info';
        toast.innerHTML = `<i class="fa-solid ${iconClass}" style="color: var(--accent-blue);"></i> ${escapeHtml(message)}`;
        
        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(10px)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3200);
    }

    // Safety Utility
    function escapeHtml(str) {
        if (!str) return '';
        return str.replace(/[&<>"']/g, (m) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        })[m]);
    }
});
