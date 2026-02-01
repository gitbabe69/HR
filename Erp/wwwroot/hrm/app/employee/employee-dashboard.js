var employeedashboard = {
    dataAnn: [],
    empAtt:[],
    editFirstLoad: null,
    init: function () {
        $(document).on('click', '[data-nav = "employee-dashboard"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav ="employee-dashboard"]');
           // common.setTitle("<div id='empTitle' class='welcome-box'></div>");
            fiscalyear.get(function (data) {
                let fyData = data.filter(x => x.IsActive === true);
                dashboard.actFyDB = fyData[0].Start;
                dashboard.actFyDA = fyData[0].End;
                employeedashboard.create();
            })
            editFirstLoad = false;
        });
        loadAMC();
    },
    
    create: function () {
        showLoader();
        $.ajax({
            url: rootPath + 'hrm/report/getemployeedashboard',
            type: "post",
            success: function (response) {
                common.parseResponse(response, function (response) {
                    if (response.EmployeeDetail == null) {
                        $("[data-nav='dashboard']").click();
                        return;
                    }
                    let photopath = getFinalfilePath(response.EmployeeDetail[0].Photo);
                    //$("#empTitle").text('');
                    //$("#empTitle").append('<div class="welcome-img"><img class="avatar-md rounded mr-3" data-avatar src="' + response.EmployeeDetail[0].Photo + '" style="height:50px; width:50px;"></div>')
                    //    .append('<div class="welcome-det"><h3>' + localizer('Welcome') + ', ' + response.EmployeeDetail[0].Name + '</h3><p>' + dateMiti.getWeekDayName() + ', ' + dateMiti.getYear() + ' ' + dateMiti.getMonthName() + ' ' + dateMiti.getMitiDay() + '</p></div>');
                    //console.log(response);
                    common.setTitle(`<a href="javascript:;" onclick="employeeProfile.layout()" class='welcome-box'><div class="welcome-img"><img class="avatar-md rounded mr-3" data-avatar src="${photopath}" style="height:50px; width:50px;"></div>
                                    <div class="welcome-det"><h3> ${localizer('Welcome')}, ${response.EmployeeDetail[0].Name} </h3><p> ${dateMiti.getWeekDayName(new Date().getDay())} ${dateMiti.getYear()} ${dateMiti.getMonthName()} ${dateMiti.getMitiDay(new Date()) }</p ></div ></a >`);

                    employeedashboard.layout(response.Permission[0]);
                    let empPieData = Enumerable.from(response.EmpAttendance).groupBy("$.Status.split('_')[0]", null, (key, g) => {
                        return {
                            Status: key,
                            Name: key == 8 ? 'Leave' : key == 9 ? 'Visit' : key == 10 ? 'Holiday' :
                                key == 11 ? 'WeekOff' : key == 7 ? 'Present' : key == 13 ? 'Field Visit' : 'Absent',
                            Count: g.count("$.Status.split('_')[0]"),
                            Color: key == 8 ? '#23C6C8' : key == 9 ? '#F8AC59' : key == 10 ? '#52BE80' :
                                key == 11 ? '#0E9AEF' : key == 7 ? '#D1DADE' : key == 13 ? '#CFCB06' : '#Ed5565',
                        }
                    }).toArray()
                    employeedashboard.empAtt = response.EmpAttendance;
                    $("#attendanceChart").dxPieChart({
                        type: "doughnut",
                        dataSource: empPieData,
                        legend: {
                            horizontalAlignment: "center",
                            verticalAlignment: "bottom"
                        },
                        "export": {
                            enabled: true
                        },
                        series: [{
                            smallValuesGrouping: {
                                mode: "topN",
                                topCount: 6
                            },
                            argumentField: "Name",
                            valueField: "Count",
                            label: {
                                visible: true,
                                format: "fixedPoint",
                                customizeText: function (point) {
                                    let lasttext = point.valueText > 1 ? ' Days' : ' Day'
                                    return point.argumentText + ": " + point.valueText + lasttext;
                                },
                                connector: {
                                    visible: true,
                                    width: 1
                                }
                            }
                        }],
                        customizePoint: function (pointInfo) {
                            return {
                                color: pointInfo.data.Color
                            }
                        }
                    });
                    $('#attendanceDetail').dxDataGrid({
                        dataSource: response.EmpAttendance,
                        height: 300,
                        allowColumnResizing: true,
                        showRowLines: true,
                        showBorders: true,
                        scrolling: {
                            mode: "native"
                        },
                        paging: {
                            enabled: false
                        },
                        columns: [
                            {
                                dataField: 'Date',
                                caption: localizer("Miti"),
                                cellTemplate: function (cellInfo, options) {
                                    $(cellInfo).append(dateMiti.getMiti(options.data.Date));
                                }
                            },
                            {
                                dataField: 'WeekDay',
                                caption: localizer("Day"),
                                alignment: 'center',
                                cellTemplate: function (cellInfo, options) {
                                    $(cellInfo).append(common.getWeek(options.data.WeekDay));
                                }
                            },
                            {
                                dataField: 'ShiftTime',
                                caption: localizer("Shift")
                            },
                            {
                                dataField: 'CheckIn',
                                caption: localizer("Check In")
                            },
                            {
                                dataField: 'CheckOut',
                                caption: localizer("Check Out")
                            },
                            {
                                dataField: 'CheckInRemarks',
                                caption: localizer("Check In Remarks")
                            },
                            {
                                dataField: 'CheckOutRemarks',
                                caption: localizer("Check Out Remarks")
                            },
                            {
                                dataField: 'WorkedHour',
                                caption: localizer("Total Hour Worked"),
                                cellTemplate: function (cellInfo, options) {
                                    $(cellInfo).append(calculateWorkTime(options.data.WorkedHour));
                                }
                            },
                            {
                                dataField: 'Status',
                                caption: localizer("Remarks"),
                                cellTemplate: function (cellInfo, options) {
                                    let text = (options.data.Status).split('_')[1];
                                    $(cellInfo).append(text);
                                }
                            }
                        ],
                        onToolbarPreparing: function (e) {
                            e.toolbarOptions.items.unshift({
                                location: "after",
                                widget: "dxButton",
                                options: {
                                    text: localizer("View all"),
                                    width: 136,
                                    onClick: function (e) {
                                        employeeDashboardPopup.popupAttendance();
                                    }
                                }
                            },
                            );
                        },
                        onRowPrepared: function (e) {
                            if (e.rowType == 'data') {
                                e.rowElement.css('background-color', e.data.Status.split('_')[2]);
                            }
                        }
                    }).dxDataGrid('instance');

                    //Announcement And Notice
                    if (response.AnnouncementAndNotice !== null) {
                        response.AnnouncementAndNotice.forEach(function (val) {
                            val.AnnouncementDate = dateMiti.getMiti(val.AnnouncementDate);
                        });
                        employeedashboard.dataAnn = response.AnnouncementAndNotice;
                    }
                    $('.announcement-list').dxDataGrid({
                        dataSource: response.AnnouncementAndNotice,
                        allowColumnResizing: true,
                        showRowLines: true,
                        showBorders: true,
                        paging: {
                            enabled: false
                        },
                        columns: [
                            {
                                dataField: "Type",
                                caption: localizer("Type"),
                                alignment: "left",
                                cellTemplate: function (cellInfo, options) {
                                    if (options.data.Type === 1) {
                                        $(cellInfo).text(localizer("Request"));
                                    }
                                    else if (options.data.Type === 2) {
                                        $(cellInfo).text(localizer("Notice"));
                                    }
                                    else if (options.data.Type === 3) {
                                        $(cellInfo).text(localizer("Announcement"));
                                    }
                                },
                            },
                            {
                                dataField: "Title",
                                caption: localizer("Title"),
                                cellTemplate: function (cellInfo, options) {
                                    $('<a/ >').attr("href", "javascript:void(0);").append(options.data.Title).on("click", function () {
                                        employeedashboard.announcementDialogBox(options.data);
                                    }).appendTo(cellInfo);
                                }
                            },
                            {
                                dataField: "AnnouncementDate",
                                caption: localizer("Announcement Miti"),
                                cellTemplate: function (cellInfo, options) {
                                    if (options.data.Type === 1 && options.data.DateDifference < 1) {
                                        $(cellInfo).append(options.data.AnnouncementDate).append(`<span class="spinner-glow spinner-glow-warning" style="float:right;height:10px;width:10px;" ></span>`);
                                    }
                                    else if (options.data.Type !== 1 && options.data.DateDifference < 7) {
                                        $(cellInfo).append(options.data.AnnouncementDate).append(`<span class="spinner-glow spinner-glow-warning" style="float:right;height:10px;width:10px;" ></span>`);
                                    }
                                    else {
                                        $(cellInfo).append(options.data.AnnouncementDate);
                                    }
                                }
                            }
                        ],
                        onToolbarPreparing: function (e) {

                            e.toolbarOptions.items.unshift({
                                location: "after",
                                widget: "dxButton",
                                options: {
                                    text: localizer("View all"),
                                    width: 136,
                                    onClick: function (e) {
                                        employeeDashboardPopup.popupAnnoucementNotice();
                                    }
                                }
                            },
                            );
                        }
                    }).dxDataGrid('instance');
                    //Thought
                    if (response.ThoughtDetail !== null) {
                        //console.log(response.ThoughtDetail);
                        $(".thought").text(response.ThoughtDetail[0].Title +` -`+ response.ThoughtDetail[0].Description);
                    }
                    //Birthday Details
                    if (response.BirthdayDetail !== null) {
                        response.BirthdayDetail.forEach(function (val) {
                            var BirthDateSplit = val.DateOfBirth.split("-");
                            var monthName = dateMiti.getMonthNameKey(BirthDateSplit[1]);
                            val.EmpBirthDate = monthName + ' ' + BirthDateSplit[2];
                        });
                    }
                    $('.birthday-list').dxDataGrid({
                        dataSource: response.BirthdayDetail,
                        height: 200,
                        allowColumnResizing: true,
                        showRowLines: true,
                        showBorders: true,
                        paging: {
                            enabled: false
                        },
                        columns: [
                            {
                                dataField: 'EmployeeName',
                                caption: localizer("Employee")
                            },
                            {
                                dataField: 'EmpBirthDate',
                                caption: localizer("Birthday"),
                                alignment: 'center'
                            },
                            {
                                dataField: 'RemDaysForBirthDay',
                                caption: localizer("Remaining Days")
                            }
                        ],
                    }).dxDataGrid('instance');

                    // Holiday Details
                    if (response.HolidayDetail !== null) {
                        response.HolidayDetail.forEach(function (val) {
                            val.FromDate = dateMiti.getMiti(val.FromDate);
                            val.ToDate = dateMiti.getMiti(val.ToDate);
                        });
                    }
                    $('.holiday-list').dxDataGrid({
                        dataSource: response.HolidayDetail,
                        allowColumnResizing: true,
                        showRowLines: true,
                        showBorders: true,
                        paging: {
                            enabled: false
                        },
                        columns: [
                            {
                                dataField: 'Title',
                                caption: localizer("Title")
                            },
                            {
                                dataField: 'FromDate',
                                caption: localizer("From Miti")
                            },
                            {
                                dataField: 'ToDate',
                                caption: localizer("To Miti")
                            },
                            {
                                dataField: 'RemainingDays',
                                caption: localizer("Remaining Days")
                            }

                        ],
                        onToolbarPreparing: function (e) {
                            e.toolbarOptions.items.unshift({
                                location: "after",
                                widget: "dxButton",
                                options: {
                                    text: localizer("View all"),
                                    width: 136,
                                    onClick: function (e) {
                                        employeeDashboardPopup.popupHoliday();
                                    }
                                }
                            });
                        }
                    }).dxDataGrid('instance');

                    //Leave Application
                    if (response.Permission[0].LAApp) {
                        if (response.LeaveApplication !== null) {
                            response.LeaveApplication.forEach(function (val) {
                                val.DateFrom = dateMiti.getMiti(val.DateFrom);
                                val.DateTo = dateMiti.getMiti(val.DateTo);
                            });
                        }
                        $('.leave-list').dxDataGrid({
                            dataSource: response.LeaveApplication,
                            allowColumnResizing: true,
                            showRowLines: true,
                            showBorders: true,
                            paging: {
                                enabled: false
                            },
                            columnChooser: {
                                enabled: true,
                                mode: "select"
                            },
                            headerFilter: {
                                visible: true,
                                allowSearch: true,
                                searchTimeout: 1
                            },
                            filterRow: {
                                visible: true
                            },
                            columns: [
                                {
                                    dataField: 'LeaveTypeName',
                                    caption: localizer('Leave Type'),
                                    width: 'auto'
                                },
                                {
                                    dataField: "DateFrom",
                                    caption: localizer("Start Date"),
                                    width: 'auto'
                                },
                                {
                                    dataField: "DateTo",
                                    caption: localizer("End Date"),
                                    width: 'auto'
                                },
                                {
                                    dataField: 'TotalDays',
                                    caption: '#',
                                    width: 'auto'
                                },
                                {
                                    dataField: "RecommendByName",
                                    caption: localizer('Recommend By'),
                                    width: 'auto',
                                    visible: false
                                },
                                {
                                    dataField: "RecommendStatus",
                                    caption: localizer('Recommend Status'),
                                    cellTemplate: function (cellInfo, options) {
                                        if (options.data.RecommendStatus === 1) {
                                            $(cellInfo).append(`<span class="text-warning">${localizer("Processing")}</span>`);
                                        }
                                        else if (options.data.RecommendStatus === 2) {
                                            $(cellInfo).append(`<span class="text-success">${localizer("Accepted")}</span>`);
                                        }
                                        else if (options.data.RecommendStatus === 3) {
                                            $(cellInfo).append(`<span class="text-danger">${localizer("Rejected")}</span>`);
                                        }
                                    },
                                    width: 'auto'
                                },
                                {
                                    dataField: "ApprovedStatus",
                                    caption: localizer('Approved Status'),
                                    cellTemplate: function (cellInfo, options) {
                                        if (options.data.ApprovedStatus === 1) {
                                            $(cellInfo).append(`<span class="text-warning">${localizer("Processing")}</span>`);
                                        }
                                        else if (options.data.ApprovedStatus === 2) {
                                            $(cellInfo).append(`<span class="text-success">${localizer("Accepted")}</span>`);
                                        }
                                        else if (options.data.ApprovedStatus === 3) {
                                            $(cellInfo).append(`<span class="text-danger">${localizer("Rejected")}</span>`);
                                        }
                                    },
                                    width: 'auto'
                                }

                            ],
                            onToolbarPreparing: function (e) {
                                e.toolbarOptions.items.unshift({
                                    location: "after",
                                    widget: "dxButton",
                                    options: {
                                        text: localizer("View all"),
                                        width: 136,
                                        onClick: function (e) {
                                            employeeDashboardPopup.popupLeave();
                                        }
                                    }
                                });
                            }
                        }).dxDataGrid('instance');
                    }

                    //Visit Application
                    if (response.Permission[0].VAApp) {
                        if (response.VisitApplication !== null) {
                            response.VisitApplication.forEach(function (val) {
                                val.DateFrom = dateMiti.getMiti(val.DateFrom);
                                val.DateTo = dateMiti.getMiti(val.DateTo);
                            });
                        }
                        $('.visit-list').dxDataGrid({
                            dataSource: response.VisitApplication,
                            allowColumnResizing: true,
                            showRowLines: true,
                            showBorders: true,
                            paging: {
                                enabled: false
                            },
                            columnChooser: {
                                enabled: true,
                                mode: "select"
                            },
                            headerFilter: {
                                visible: true,
                                allowSearch: true,
                                searchTimeout: 1
                            },
                            filterRow: {
                                visible: true
                            },
                            columns: [
                                {
                                    dataField: "VisitTypeName",
                                    caption: localizer("Visit Type"),
                                    width: 'auto'
                                },
                                {
                                    dataField: "DateFrom",
                                    caption: localizer("Start Date"),
                                    width: 'auto'
                                },
                                {
                                    dataField: "DateTo",
                                    caption: localizer("End Date"),
                                    width: 'auto'
                                },
                                {
                                    dataField: "TotalDays",
                                    caption: "#",
                                    width: 'auto'
                                },
                                {
                                    dataField: "RecommendByName",
                                    caption: localizer("Recommend By"),
                                    width: 'auto',
                                    visible: false
                                },
                                {
                                    dataField: "RecommendStatus",
                                    caption: localizer("Recommend Status"),
                                    cellTemplate: function (cellInfo, options) {
                                        if (options.data.RecommendStatus === 1) {
                                            $(cellInfo).append(`<span class="text-warning">${localizer("Processing")}</span>`);
                                        }
                                        else if (options.data.RecommendStatus === 2) {
                                            $(cellInfo).append(`<span class="text-success">${localizer("Accepted")}</span>`);
                                        }
                                        else if (options.data.RecommendStatus === 3) {
                                            $(cellInfo).append(`<span class="text-danger">${localizer("Rejected")}</span>`);
                                        }
                                    },
                                    width: 'auto'
                                },
                                {
                                    dataField: "ApprovedStatus",
                                    caption: localizer('Approved Status'),
                                    cellTemplate: function (cellInfo, options) {
                                        if (options.data.ApprovedStatus === 1) {
                                            $(cellInfo).append(`<span class="text-warning">${localizer("Processing")}</span>`);
                                        }
                                        else if (options.data.ApprovedStatus === 2) {
                                            $(cellInfo).append(`<span class="text-success">${localizer("Accepted")}</span>`);
                                        }
                                        else if (options.data.ApprovedStatus === 3) {
                                            $(cellInfo).append(`<span class="text-danger">${localizer("Rejected")}</span>`);
                                        }
                                    },
                                    width: 'auto'
                                }
                            ],
                            onToolbarPreparing: function (e) {
                                e.toolbarOptions.items.unshift({
                                    location: "after",
                                    widget: "dxButton",
                                    options: {
                                        text: localizer("View all"),
                                        width: 136,
                                        onClick: function (e) {
                                            employeeDashboardPopup.popupVisit();
                                        }
                                    }
                                });
                            }
                        }).dxDataGrid('instance');
                    }

                    //Field Visit Application
                    if (response.Permission[0].FAApp) {
                        if (response.FieldVisitApplication !== null) {
                            response.FieldVisitApplication.forEach(function (val) {
                                val.FieldDate = dateMiti.getMiti(val.FieldDate);
                            });
                        }
                        $('.field-list').dxDataGrid({
                            dataSource: response.FieldVisitApplication,
                            allowColumnResizing: true,
                            showRowLines: true,
                            showBorders: true,
                            paging: {
                                enabled: false
                            },
                            columnChooser: {
                                enabled: true,
                                mode: "select"
                            },
                            headerFilter: {
                                visible: true,
                                allowSearch: true,
                                searchTimeout: 1
                            },
                            filterRow: {
                                visible: true
                            },
                            columns: [
                                {
                                    dataField: "FieldDate",
                                    caption: localizer("Field Miti"),
                                    width: 'auto'
                                },
                                {
                                    dataField: "TimeFrom",
                                    caption: localizer("Time From"),
                                    dataType: "datetime",
                                    format: "shortTime",
                                    editorOptions: {
                                        displayFormat: "shortTime",
                                        type: "time"
                                    },
                                    width: 'auto'
                                },
                                {
                                    dataField: "TimeTo",
                                    caption: localizer("Time To"),
                                    dataType: "datetime",
                                    format: "shortTime",
                                    editorOptions: {
                                        displayFormat: "shortTime",
                                        type: "time"
                                    },
                                    width: 'auto'
                                },
                                {
                                    dataField: "RecommendName",
                                    caption: localizer("Recommend By"),
                                    width: 'auto',
                                    visible: false
                                },
                                {
                                    dataField: "RecommendStatus",
                                    caption: localizer("Recommend Status"),
                                    cellTemplate: function (cellInfo, options) {
                                        if (options.data.RecommendStatus === 1) {
                                            $(cellInfo).append(`<span class="text-warning">${localizer("Processing")}</span>`);
                                        }
                                        else if (options.data.RecommendStatus === 2) {
                                            $(cellInfo).append(`<span class="text-success">${localizer("Accepted")}</span>`);
                                        }
                                        else if (options.data.RecommendStatus === 3) {
                                            $(cellInfo).append(`<span class="text-danger">${localizer("Rejected")}</span>`);
                                        }
                                    },
                                    width: 'auto'
                                },
                                {
                                    dataField: "ApprovedStatus",
                                    caption: localizer('Approved Status'),
                                    cellTemplate: function (cellInfo, options) {
                                        if (options.data.ApprovedStatus === 1) {
                                            $(cellInfo).append(`<span class="text-warning">${localizer("Processing")}</span>`);
                                        }
                                        else if (options.data.ApprovedStatus === 2) {
                                            $(cellInfo).append(`<span class="text-success">${localizer("Accepted")}</span>`);
                                        }
                                        else if (options.data.ApprovedStatus === 3) {
                                            $(cellInfo).append(`<span class="text-danger">${localizer("Rejected")}</span>`);
                                        }
                                    },
                                    width: 'auto'
                                }
                            ],
                            onToolbarPreparing: function (e) {
                                e.toolbarOptions.items.unshift({
                                    location: "after",
                                    widget: "dxButton",
                                    options: {
                                        text: localizer("View all"),
                                        width: 136,
                                        onClick: function (e) {
                                            employeeDashboardPopup.popupField();
                                        }
                                    }
                                });
                            }
                        }).dxDataGrid('instance');
                    }

                    //Forget Entry Application
                    if (response.Permission[0].FEApp) {
                        if (response.ForgetEntryApplication !== null) {
                            response.ForgetEntryApplication.forEach(function (val) {
                                val.ForgotDate = dateMiti.getMiti(val.ForgotDate);
                            });
                        }
                        $('.forget-list').dxDataGrid({
                            dataSource: response.ForgetEntryApplication,
                            allowColumnResizing: true,
                            showRowLines: true,
                            showBorders: true,
                            paging: {
                                enabled: false
                            },
                            columnChooser: {
                                enabled: true,
                                mode: "select"
                            },
                            headerFilter: {
                                visible: true,
                                allowSearch: true,
                                searchTimeout: 1
                            },
                            filterRow: {
                                visible: true
                            },
                            columns: [
                                {
                                    dataField: "CheckType",
                                    caption: localizer("Check Type"),
                                    cellTemplate: function (cellInfo, options) {
                                        $(cellInfo).append(`${options.data.CheckType === 1 ? localizer("Check In") : options.data.CheckType === 2 ? localizer("Check Out") : options.data.CheckType === 3 ? localizer("Break In") : localizer("Break Out")}`);
                                    },
                                    width: 'auto'
                                },
                                {
                                    dataField: "ForgotDate",
                                    caption: localizer("Forgot Date"),
                                    width: 'auto'
                                },
                                {
                                    dataField: "ForgotTime",
                                    caption: localizer("Forgot Time"),
                                    dataType: "datetime",
                                    format: "shortTime",
                                    editorOptions: {
                                        displayFormat: "shortTime",
                                        type: "time"
                                    },
                                    width: 'auto'
                                },
                                {
                                    dataField: "RecommendByName",
                                    caption: localizer("Recommend By"),
                                    width: 'auto',
                                    visible: false
                                },
                                {
                                    dataField: "RecommendStatus",
                                    caption: localizer("Recommend Status"),
                                    cellTemplate: function (cellInfo, options) {
                                        if (options.data.RecommendStatus === 1) {
                                            $(cellInfo).append(`<span class="text-warning">${localizer("Processing")}</span>`);
                                        }
                                        else if (options.data.RecommendStatus === 2) {
                                            $(cellInfo).append(`<span class="text-success">${localizer("Accepted")}</span>`);
                                        }
                                        else if (options.data.RecommendStatus === 3) {
                                            $(cellInfo).append(`<span class="text-danger">${localizer("Rejected")}</span>`);
                                        }
                                    },
                                    width: 'auto'
                                },
                                {
                                    dataField: "ApprovedStatus",
                                    caption: localizer('Approved Status'),
                                    cellTemplate: function (cellInfo, options) {
                                        if (options.data.ApprovedStatus === 1) {
                                            $(cellInfo).append(`<span class="text-warning">${localizer("Processing")}</span>`);
                                        }
                                        else if (options.data.ApprovedStatus === 2) {
                                            $(cellInfo).append(`<span class="text-success">${localizer("Accepted")}</span>`);
                                        }
                                        else if (options.data.ApprovedStatus === 3) {
                                            $(cellInfo).append(`<span class="text-danger">${localizer("Rejected")}</span>`);
                                        }
                                    },
                                    width: 'auto'
                                }
                            ],
                            onToolbarPreparing: function (e) {

                                e.toolbarOptions.items.unshift({
                                    location: "after",
                                    widget: "dxButton",
                                    options: {
                                        text: localizer("View all"),
                                        width: 136,
                                        onClick: function (e) {
                                            employeeDashboardPopup.popupForget();
                                        }
                                    }
                                },
                                );
                            },
                        }).dxDataGrid('instance');
                    }

                    $('#dHead').text(localizer('Monthly Attendance Summary'));
                    $('#anHead').text(localizer("Announcement/Notice Summary"));
                    $('#maHead').text(localizer('Monthly Attendance Summary List'));
                    hideLoader();
                });
            }
        });
    },
    layout: function (Permission) {
        let html =
            `<div class="demo-container col-md-12">
                <div class="row">
                    <div class="col-md-8">
                        <div class="requests-List"></div>
                    </div>
                    <div class="col-md-4">
                        <div class="thought-List"></div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <h3 id="dHead" class="long-title"></h3>
                        <div id="attendanceChart"></div>
                    </div>
                    <div class="col-md-6">
                        <div class="card">
                            <div class="card-body">
                                <div class="card-title" id="anHead"></div>
                                <div class="announcement-list"></div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-12">
                        <div class="card">
                            <div class="card-body">
                                <h1 class="card-title" id="maHead"></h1>
                                <div id="attendanceDetail"></div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <div class="birthday-List"></div>
                    </div>
                    <div class="col-md-6">
                        <div class="holiday-List"></div>
                    </div>
                </div>
                <div class="row">
            `;
        if (Permission.LAApp) {
            html += `
                    <div class="col-md-6">
                        <div class="leave-List"></div>
                    </div>
            `;
        }
        if (Permission.VAApp) {
            html += `
                    <div class="col-md-6">
                        <div class="visit-List"></div>
                    </div>
            `;
        }
        html += `
                </div>
                <div class="row">
        `;
        if (Permission.FAApp) {
            html += `
                    <div class="col-md-6">
                        <div class="field-List"></div>
                    </div>
            `;
        }
        if (Permission.FEApp) {
            html += `
                    <div class="col-md-6">
                        <div class="forget-List"></div>
                    </div>
            `;
        }
        html += `
                </div>
            </div>`;
        common.setWorkspace(html);

        let requestList =
            `<div class="card">
                <div class="card-body">
                    <h1 class="card-title">${localizer('Requests')}</h1>
                    <br/>
                    <div class="row">`;
        if (Permission.LAApp) {
            requestList += `
                        <div class="col-md-3">
                            <p class="card-text">                                                    
                                <a href="javascript:;" onclick="leaveApplication.create(editFirstLoad);" class="text-primary mr-2" ><i class="fas fa-leaf"> ${localizer('Leave Application')}</i></a>                                                                                                               
                            </p>
                        </div>
            `;
        }
        if (Permission.VAApp) {
            requestList += `
                        <div class="col-md-3">
                            <p class="card-text">
                                <a href="javascript:;" onclick="visitApplication.create()" class="text-primary mr-2" ><i class="fa fa-plane"> ${localizer('Visit Application')}</i></a>
                            </p>
                        </div>
            `;
        }
        if (Permission.FAApp) {
            requestList += `
                        <div class="col-md-3">
                            <p class="card-text">
                                <a href="javascript:;" onclick="fieldApplication.create()" class="text-primary mr-2" ><i class="fas fa-user-clock"> ${localizer('Field Application')}</i></a>
                            </p>
                        </div>
            `;
        }
        if (Permission.FEApp) {
            requestList += `
                        <div class="col-md-3">
                            <p class="card-text">
                                <a href="javascript:;" onclick="forgetEntryApplication.create()" class="text-primary mr-2" ><i class="fas fa-route"> ${localizer('Forget Entry Application')}</i></a>
                            </p>
                        </div>
            `;
        }
        requestList += `
                    </div>                
                </div>
            </div>`;
        $(".requests-List").append(requestList);

        let thoughtList =
            `<div class="card">
                <div class="card-body">
                    <h1 class="card-title">${localizer("Thought of the day")}</h1>
                    <br />
                    <p class="card-text thought">
                       
                     </p>
                </div>
            </div>`;
        $(".thought-List").append(thoughtList);

        let birthdayList =
            `<div class="card">
                <div class="card-body">
                    <div class="card-title">${localizer("Upcoming Birthday List")}</div><br/>                                               
                    <div class="birthday-list"></div>
                </div>
            </div>`;
        $(".birthday-List").append(birthdayList);

        let holidayList =
            `<div class="card">
                <div class="card-body">
                   <div class="card-title">${localizer("Upcoming Holiday List")}</div>
                   <div class="holiday-list"></div>
                </div>
            </div>`;
        $(".holiday-List").append(holidayList);

        if (Permission.LAApp) {
            let leaveList =
                `<div class="card">
                    <div class="card-body">
                        <div class="card-title">${localizer("Leave Posting List")}</div>                                                    
                        <div class="leave-list"></div>
                    </div>
                </div>`;
            $(".leave-List").append(leaveList);
        }
        if (Permission.VAApp) {
            let visitList =
                `<div class="card">
                    <div class="card-body">
                       <div class="card-title">${localizer("Visit Posting List")}</div>
                       <div class="visit-list"></div>
                    </div>
                </div>`;
            $(".visit-List").append(visitList);
        }
        if (Permission.FAApp) {
            let fieldList =
                `<div class="card">
                    <div class="card-body">
                        <div class="card-title">${localizer("Field Posting List")}</div>                                                    
                        <div class="field-list"></div>
                    </div>
                </div>`;
            $(".field-List").append(fieldList);
        }
        if (Permission.FEApp) {
            let forgetList =
                `<div class="card">
                    <div class="card-body">
                       <div class="card-title">${localizer("Forget Entry List")}</div>
                       <div class="forget-list"></div>
                    </div>
                </div>`;
            $(".forget-List").append(forgetList);
        }

    },

    announcementDialogBox: function (ctx) {
        let data = common.find(employeedashboard.dataAnn, ctx.Id);
        employeedashboard.DialogBox(data);
    },

    DialogBox: function (data) {
        var _content = $.confirm({
            closeIcon: true,
            type: 'purple',
            columnClass: 'col-md-6',
            title: localizer(""),
            keyboardEnabled: true,
            escapeKey: 'btnClose',
            content: function () {
                let html = ``;
                {
                    html += `<div class="col-md-12">                                
                                <h4 class="text-center">${data.Title}</h4>
                                <p class="text-right">Miti : ${data.AnnouncementDate}</p >
                                <p>${data.Description}</p>
                                <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary" style="display:none">${localizer("Close")}</button>
                            </div>`;
                }
                return html;
            },
            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },
        });
    }
};
$(document).ready(function () {
    employeedashboard.init();
});
