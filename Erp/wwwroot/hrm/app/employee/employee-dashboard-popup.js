var employeeDashboardPopup = {
    data: [],
    popup: null,
    init: function () {
        $(document).on('click', '[data-nav="employee-dashboard-popup"]', function (e) {
            e.preventDefault();
            
        });
    },
    popupAnnoucementNotice: function () {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-10',
            title: localizer("Announcement/Notice Summary"),
            content: function () {
                let html =
                    `<div class="row col-md-12">                              
                        <div id="announcement-list"></div>
                    </div>`;
                return html;
            },
            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },
            onContentReady: function () {
                showLoader();
                $.ajax({
                    url: rootPath + 'hrm/announcement/getemployeeannouncementnotice',
                    method: "post",
                    success: function (response) {
                        common.parseResponse(response, function (response) {
                            //Announcement And Notice
                            response.forEach(function (val) {
                                val.AnnouncementDate = dateMiti.getMiti(val.AnnouncementDate);
                            });
                            $('#announcement-list').dxDataGrid({
                                dataSource: response,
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
                                        alignment: "left",
                                        width: 'auto'
                                    },
                                    {
                                        dataField: "Title",
                                        caption: localizer("Title"),
                                        width: 'auto'
                                    },
                                    {
                                        dataField: "Description",
                                        caption: localizer("Description")
                                    },
                                    {
                                        dataField: "AnnouncementDate",
                                        caption: localizer("Announcement Miti"),
                                        width: 'auto'
                                    }
                                ]
                            }).dxDataGrid('instance');
                        });
                        hideLoader();
                    }
                });
            }

        })

    },
    popupAttendance: function () {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-12',
            title: localizer("Monthly Attendance Summary List"),
            content: function () {
                let html =
                    `<div class="row col-md-12">                              
                        <div id="attendance-list"></div>
                    </div>`;
                return html;
            },
            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },
            onContentReady: function () {
                showLoader();
                $('#attendance-list').dxDataGrid({
                    dataSource: employeedashboard.empAtt,
                    allowColumnResizing: true,
                    showRowLines: true,
                    showBorders: true,
                    paging: {
                        enabled: true
                    },
                    scrolling: {
                        mode: "native"
                    },
                    columns: [
                        {
                            dataField: 'Date',
                            caption: localizer("Miti"),
                            cellTemplate: function (cellInfo, options) {
                                $(cellInfo).append(dateMiti.getMiti(options.data.Date));
                            },
                            width: 'auto'
                        },
                        {
                            dataField: 'WeekDay',
                            caption: localizer("Day"),
                            alignment: 'center',
                            cellTemplate: function (cellInfo, options) {
                                $(cellInfo).append(common.getWeek(options.data.WeekDay));
                            },
                            width: 'auto'
                        },
                        {
                            dataField: 'ShiftTime',
                            caption: localizer("Shift"),
                            width: 'auto'
                        },
                        {
                            dataField: 'CheckIn',
                            caption: localizer("Check In"),
                            width: 'auto'
                        },
                        {
                            dataField: 'CheckOut',
                            caption: localizer("Check Out"),
                            width: 'auto'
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
                            },
                            width: 'auto'
                        }
                    ],
                    onRowPrepared: function (e) {
                        if (e.rowType == 'data') {
                            e.rowElement.css('background-color', e.data.Status.split('_')[2]);
                        }
                    }
                }).dxDataGrid('instance');
                hideLoader();
            }

        })

    },
    popupHoliday: function () {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: localizer("Holiday List"),
            content: function () {
                let html = 
                    `<div class="row col-md-12">                              
                        <div id="holiday-list"></div>
                    </div>`;
                return html;
            },
            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },
            onContentReady: function () {
                showLoader();
                $.ajax({
                    url: rootPath + 'hrm/setup/getemployeeholiday',
                    method: "post",
                    success: function (response) {
                        common.parseResponse(response, function (response) {
                            response.forEach(function (val) {
                                val.FromDate = dateMiti.getMiti(val.FromDate);
                                val.ToDate = dateMiti.getMiti(val.ToDate);
                            });
                            //Holiday List
                            $('#holiday-list').dxDataGrid({
                                dataSource: response,
                                allowColumnResizing: true,
                                showRowLines: true,
                                showBorders: true,
                                paging: {
                                    enabled: true
                                },
                                scrolling: {
                                    mode: "native"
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

                            }).dxDataGrid('instance');
                        });
                        hideLoader();
                    }
                });
            }

        }) 

    },
    popupLeave: function () {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-12',
            title: localizer("Leave Posting List"),
            content: function () {
                let html =
                    `<div class="row col-md-12">                              
                        <div id="leave-list"></div>
                    </div>`;
                return html;
            },
            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },
            onContentReady: function () {
                showLoader();
                $.ajax({
                    url: rootPath + 'hrm/leaveapplication/getemployeeleaveapplication',
                    method: "post",
                    success: function (response) {
                        common.parseResponse(response, function (response) {
                            response.forEach(function (val) {
                                val.DateFrom = dateMiti.getMiti(val.DateFrom);
                                val.DateTo = dateMiti.getMiti(val.DateTo);
                            });
                            //Leave Application
                            $('#leave-list').dxDataGrid({
                                dataSource: response,
                                allowColumnResizing: true,
                                showRowLines: true,
                                showBorders: true,
                                paging: {
                                    enabled: true
                                },
                                scrolling: {
                                    mode: "native"
                                },
                                columns: [
                                    {
                                        dataField: 'LeaveTypeName',
                                        caption: localizer('Leave Type'),
                                        width: 'auto'
                                    },
                                    {
                                        dataField: "DateFrom",
                                        caption: localizer("Start Miti")
                                    },
                                    {
                                        dataField: "DateTo",
                                        caption: localizer("End Miti")
                                    },
                                    {
                                        dataField: 'TotalDays',
                                        caption: '#',
                                        width:'auto'
                                    },
                                    {
                                        dataField: "RecommendByName",
                                        caption: localizer('Recommend By')
                                    },
                                    {
                                        dataField: "ApprovedByName",
                                        caption: localizer('Approved By'),
                                        visible: false
                                    },
                                    {
                                        dataField: "Remarks",
                                        caption: localizer('Remarks')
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
                                        width:'auto'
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
                                    },
                                    {
                                        dataField: "Id",
                                        caption: localizer("Action"),
                                        alignment: 'left',
                                        width: 'auto',
                                        cellTemplate: function (cellInfo, options) {
                                            if (options.data.ApprovedStatus === 2) {
                                                if (options.data.IsLeaveAndVisitPrintApplicable === true) {
                                                    $("<a />").attr("href", "javascript:void(0)").append('<i class="fas fa-print"></i>').on("click", function () {
                                                        leaveApplication.print(options.data)
                                                    }).appendTo(cellInfo);
                                                }
                                            }
                                            if (options.data.Attachment !== null) {
                                                $("<a />").attr("href", "javascript:void(0)").append('&nbsp;  <i class="fas fa-download"></i>').on("click", function () {
                                                    leaveApplication.download(options.data);
                                                }).appendTo(cellInfo);
                                            }
                                        }
                                    }

                                ],
                            }).dxDataGrid('instance');
                        });
                        hideLoader();
                    }
                });
            }

        })

    },
    popupVisit: function () {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-12',
            title: localizer("Visit Posting List"),
            content: function () {
                let html =
                    `<div class="row col-md-12">                              
                        <div id="visit-list"></div>
                    </div>`;
                return html;
            },
            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },
            onContentReady: function () {
                showLoader();
                $.ajax({
                    url: rootPath + 'hrm/visitapplication/getemployeevisitapplication',
                    method: "post",
                    success: function (response) {
                        common.parseResponse(response, function (response) {
                            response.forEach(function (val) {
                                val.DateFrom = dateMiti.getMiti(val.DateFrom);
                                val.DateTo = dateMiti.getMiti(val.DateTo);
                            });
                            $('#visit-list').dxDataGrid({
                                dataSource: response,
                                allowColumnResizing: true,
                                showRowLines: true,
                                showBorders: true,
                                paging: {
                                    enabled: true
                                },
                                scrolling: {
                                    mode: "native"
                                },
                                columns: [
                                    {
                                        dataField: "VisitTypeName",
                                        caption: localizer("Visit Type"),
                                        width: 'auto'
                                    },
                                    {
                                        dataField: "DateFrom",
                                        caption: localizer("Start Miti")
                                    },
                                    {
                                        dataField: "DateTo",
                                        caption: localizer("End Miti")
                                    },
                                    {
                                        dataField: "TotalDays",
                                        caption: "#",
                                        width:'auto'
                                    },
                                    {
                                        dataField: "RecommendByName",
                                        caption: localizer("Recommend By"),
                                    },
                                    {
                                        dataField: "ApprovedByName",
                                        caption: localizer('Approved By'),
                                        visible: false
                                    },
                                    {
                                        dataField: "Remarks",
                                        caption: localizer('Remarks')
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
                                    },
                                    {
                                        dataField: "Id",
                                        caption: localizer("Action"),
                                        alignment: 'left',
                                        width: 'auto',
                                        cellTemplate: function (cellInfo, options) {
                                            if (options.data.ApprovedStatus === 2) {
                                                if (options.data.IsLeaveAndVisitPrintApplicable === true) {
                                                    $("<a />").attr("href", "javascript:void(0)").append('<i class="fas fa-print"></i>').on("click", function () {
                                                        visitApplication.print(options.data)
                                                    }).appendTo(cellInfo);
                                                }
                                            }


                                            if (options.data.Attachment !== null) {
                                                $("<a />").attr("href", "javascript:void(0)").append('&nbsp;  <i class="fas fa-download"></i>').on("click", function () {
                                                    visitApplication.download(options.data);
                                                }).appendTo(cellInfo);
                                            }
                                        }
                                    }
                                ]
                            }).dxDataGrid('instance');
                        });
                        hideLoader();
                    }
                });
            }

        })

    },
    popupField: function () {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-12',
            title: localizer("Field Posting List"),
            content: function () {
                let html =
                    `<div class="row col-md-12">                              
                        <div id="field-list"></div>
                    </div>`;
                return html;
            },
            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },
            onContentReady: function () {
                showLoader();
                $.ajax({
                    url: rootPath + 'hrm/fieldapplication/getemployeefieldapplication',
                    method: "post",
                    success: function (response) {
                        common.parseResponse(response, function (response) {
                            response.forEach(function (val) {
                                val.FieldDate = dateMiti.getMiti(val.FieldDate);
                            });
                            //Field Visit Application
                            $('#field-list').dxDataGrid({
                                dataSource: response,
                                allowColumnResizing: true,
                                showRowLines: true,
                                showBorders: true,
                                paging: {
                                    enabled: true
                                },
                                scrolling: {
                                    mode: "native"
                                },
                                columns: [
                                    {
                                        dataField: "FieldDate",
                                        caption: localizer("Field Miti")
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
                                        caption: localizer("Recommend By")
                                    },
                                    {
                                        dataField: "ApprovedByName",
                                        caption: localizer('Approved By'),
                                        visible: false
                                    },
                                    {
                                        dataField: "Remarks",
                                        caption: localizer('Remarks')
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
                                    },
                                    {
                                        dataField: "Id",
                                        caption: localizer("Action"),
                                        alignment: 'left',
                                        width: 'auto',
                                        cellTemplate: function (cellInfo, options) {
                                            if (options.data.Attachment !== null) {
                                                $("<a />").attr("href", "javascript:void(0)").append('&nbsp;  <i class="fas fa-download"></i>').on("click", function () {
                                                    fieldApplication.download(options.data);
                                                }).appendTo(cellInfo);
                                            }
                                        }
                                    }
                                ]
                            }).dxDataGrid('instance');
                        });
                        hideLoader();
                    }
                });
            }

        })

    },
    popupForget: function () {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-12',
            title: localizer("Forget Entry List"),
            content: function () {
                let html =
                    `<div class="row col-md-12">                              
                        <div id="forget-list"></div>
                    </div>`;
                return html;
            },
            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },
            onContentReady: function () {
                showLoader();
                $.ajax({
                    url: rootPath + 'hrm/forgetentry/getemployeeforgetentryapplication',
                    method: "post",
                    success: function (response) {
                        common.parseResponse(response, function (response) {
                            response.forEach(function (val) {
                                val.ForgotDate = dateMiti.getMiti(val.ForgotDate);
                            });
                            //Forget Entry Application
                            $('#forget-list').dxDataGrid({
                                dataSource: response,
                                allowColumnResizing: true,
                                showRowLines: true,
                                showBorders: true,
                                paging: {
                                    enabled: true
                                },
                                scrolling: {
                                    mode: "native"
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
                                    },
                                    {
                                        dataField: "ApprovedByName",
                                        caption: localizer('Approved By'),
                                        visible: false
                                    },
                                    {
                                        dataField: "Remarks",
                                        caption: localizer('Remarks')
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
                                    },
                                    {
                                        dataField: "Id",
                                        caption: localizer("Action"),
                                        alignment: 'left',
                                        width: 'auto',
                                        cellTemplate: function (cellInfo, options) {
                                            if (options.data.Attachment !== null) {
                                                $("<a />").attr("href", "javascript:void(0)").append('&nbsp;  <i class="fas fa-download"></i>').on("click", function () {
                                                    forgetEntryApplication.download(options.data);
                                                }).appendTo(cellInfo);
                                            }
                                        }
                                    }
                                ]
                            }).dxDataGrid('instance');
                        });
                        hideLoader();
                    }
                });
            }

        })

    }
};
$(document).ready(function () {
    employeeDashboardPopup.init();
});