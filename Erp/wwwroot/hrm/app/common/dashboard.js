var dashboard = {
    data: [],
    grid: null,
    actFyDB: null,
    actFyDA: null,
    prevFyStart: null,
    prevFyEnd:null,
    init: function () {
        $(document).on('click', '[data-nav="dashboard"]', function (e) {
            e.preventDefault();
            if (sessionStorage.getItem('pis-status-01') === 'true') {
                $(".loader").hide();
                $("[data-nav='employee']").click();
                return;
            }
   
            common.activateNav('[data-nav="dashboard"]');
            common.setTitle(localizer("Dashboard"));
            //dashboard.CheckPermission(function () {});
            dashboard.layoutDashboard();
            loadAMC();
        });
    },
    //CheckPermission: function (onSuccess) {
    //    if (common.isFunction(onSuccess)) {
    //        if (permission.hasPermission("Administrator")) {
    //            dashboard.layoutDashboard();
    //        }
    //        else if (permission.hasPermission("OfficeAdministrator")) {
    //            $.ajax({
    //                url: rootPath + 'hrm/report/getofficeid',
    //                success: function (response) {
    //                    dashboard.layoutOfficeSpecific(response);
    //                }
    //            });
    //        }
    //    }

    //},
    layoutDashboard: function () {
        showLoader();
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="dashboard-list"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);

        $.ajax({
            url: rootPath + 'hrm/report/getdashboardmain',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    dashboard.data = response.TotalOfficeDetail;
                    dashboard.print(response.Permission[0].FVApp);
                });
                hideLoader();
            }
        });
    },
    print: function (fvApp) {
        dashboard.grid = $('[data-list="dashboard-list"]').dxDataGrid({
            dataSource: dashboard.data,
            allowColumnReordering: true,
            allowColumnResizing: true,
            columnAutoWidth: true,
            searchPanel: {
                visible: true,
                width: 300,
                placeholder: localizer("Search..."),
                highlightSearchText: true
            },
            headerFilter: {
                allowSearch: true,
                searchTimeout: 1,
                visible: true
            },
            filterRow: {
                visible: true
            },
            stateStoring: {
                enabled: true,
                type: "localStorage",
                storageKey: "dashboard-list"
            },
            showRowLines: true,
            showBorders: true,
            columns: [
                {
                    dataField: 'Name',
                    caption: localizer('Office Name'),
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append(options.data.Name).on("click", function () {
                            dashboard.layoutOfficeSpecific(options.data.OfficeId);
                        }).appendTo(cellInfo);
                    }
                },
                {
                    dataField: 'TotalEmployee',
                    caption: localizer('Total Employee'),
                    alignment: 'center'
                },
                {
                    dataField: 'TotalPresent',
                    caption: localizer('Present'),
                    alignment: 'center'
                },
                {
                    dataField: 'TotalAbsent',
                    caption: localizer('Absent'),
                    alignment: 'center'

                },
                {
                    dataField: 'TotalLeave',
                    caption: localizer('Leave'),
                    alignment: 'center'
                },
                {
                    dataField: 'TotalVisit',
                    caption: localizer('Visit'),
                    alignment: 'center'
                },
                {
                    dataField: 'TotalField',
                    caption: localizer('Field'),
                    alignment: 'center',
                    visible: fvApp
                }
            ],
            summary: {
                totalItems: [
                    {
                        column: "Name",
                        summaryType: "count",
                        displayFormat: `${localizer('Office')}: {0}`,
                    }, {
                        column: "TotalEmployee",
                        summaryType: "sum",
                        displayFormat: `${localizer('Employee')}: {0}`,
                    }, {
                        column: "TotalPresent",
                        summaryType: "sum",
                        displayFormat: `${localizer('Present')}: {0}`,
                    }, {
                        column: "TotalAbsent",
                        summaryType: "sum",
                        displayFormat: `${localizer('Absent')}: {0}`,
                    }, {
                        column: "TotalLeave",
                        summaryType: "sum",
                        displayFormat: `${localizer('Leave')}: {0}`,
                    }, {
                        column: "TotalVisit",
                        summaryType: "sum",
                        displayFormat: `${localizer('Visit')}: {0}`,
                    }, {
                        column: "TotalField",
                        summaryType: "sum",
                        displayFormat: `${localizer('Field')}: {0}`,
                        visible: fvApp
                    }
                ]
            },

            onToolbarPreparing: function (e) {

                e.toolbarOptions.items.unshift(
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("dashboard-list");
                            dashboard.layoutDashboard();
                        }
                    }
                );
            },
            paging: {
                pageSize: 50
            },
            pager: {
                allowedPageSizes: [50, 100, 150],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Dashboard') + ")",
                showInfo: true,
                showNavigationButtons: true,
                showPageSizeSelector: true,
                visible: true
            }
        }).dxDataGrid('instance');
    },

    layoutOfficeSpecific: function (Id) {
        common.setTitle(localizer("Dashboard Details"));
        showLoader();
        let officeDashboard =
            `<div class="dashboard-container col-md-12">
                <div class="long-title"><h3 id="dHead"></h3></div>
                <div id="chart"></div><br>
                <div class="long-title"><h3 id="tHead"></h3></div>
                <div id="doughnutChart"></div><br>
                <div id="infoDiv"></div><br>
                <div id="attDetail"></div><br><br>
            </div>`;
        common.setWorkspace(officeDashboard);

        $.ajax({
            url: rootPath + 'hrm/report/getdashboardofficespecific',
            data: { OfficeId: Id },
            type: "post",
            success: function (response) {
                common.parseResponse(response, function (response) {
                    response.GraphDetail.forEach(function (val) {
                        val.AttendanceDate = dateMiti.getMiti(val.AttendanceDate);
                    });
                    let fvApp = response.Permission[0].FVApp;
                    let doughnutData = [];
                    let seriesData = [];
                    doughnutData.push(
                        {
                            region: "Present",
                            val: response.GraphDetail[0].TotalPresent
                        },
                        {
                            region: "Absent",
                            val: response.GraphDetail[0].TotalAbsent
                        },
                        {
                            region: "Leave",
                            val: response.GraphDetail[0].TotalLeave
                        },
                        {
                            region: "Visit",
                            val: response.GraphDetail[0].TotalVisit
                        }
                    )
                    seriesData.push(
                        { valueField: "TotalPresent", name: "Present" },
                        { valueField: "TotalAbsent", name: "Absent" },
                        { valueField: "TotalLeave", name: "Leave" },
                        { valueField: "TotalVisit", name: "Visit" }
                    )
                    if (fvApp) {
                        doughnutData.push(
                            {
                                region: "Field",
                                val: response.GraphDetail[0].TotalField
                            }
                        )
                        seriesData.push(
                            { valueField: "TotalField", name: "Field" }
                        )
                    }

                    $("#chart").dxChart({
                        dataSource: response.GraphDetail,
                        commonSeriesSettings: {
                            argumentField: "AttendanceDate",
                            type: "spline",
                            point: {
                                hoverMode: "allArgumentPoints"
                            }
                        },
                        argumentAxis: {
                            valueMarginsEnabled: false,
                            discreteAxisDivisionMode: "crossLabels",
                            grid: {
                                visible: true
                            }
                        },
                        crosshair: {
                            enabled: true,
                            color: "#949494",
                            width: 3,
                            dashStyle: "dot",
                            label: {
                                visible: true,
                                backgroundColor: "#949494",
                                font: {
                                    color: "#fff",
                                    size: 12,
                                }
                            }
                        },
                        series: seriesData,
                        legend: {
                            verticalAlignment: "bottom",
                            horizontalAlignment: "center",
                            itemTextPosition: "bottom",
                            equalColumnWidth: true
                        },
                        "export": {
                            enabled: true
                        },
                        tooltip: {
                            enabled: true
                        }
                    });

                    $('#doughnutChart').dxPieChart({
                        dataSource: doughnutData,
                        innerRadius: 0.65,
                        resolveLabelOverlapping: "shift",
                        sizeGroup: "piesGroup",
                        legend: {
                            visible: false
                        },
                        type: "doughnut",
                        series: [{
                            argumentField: "region",
                            valueField: "val",
                            label: {
                                visible: true,
                                connector: {
                                    visible: true
                                },
                                format: "fixedPoint",
                                backgroundColor: "none",
                                customizeText: function (e) {
                                    return e.argumentText + "\n" + e.valueText;
                                }
                            }
                        }],
                        centerTemplate: function (pieChart, container) {
                            var total = response.GraphDetail[0].TotalEmployee,
                                content = $('<svg><circle cx="100" cy="100" fill="#eee" r="' + (pieChart.getInnerRadius() - 6) + '"></circle>' +
                                    '<text text-anchor="middle" style="font-size: 18px" x="100" y="120" fill="#494949">' +
                                    '<tspan x="100" y="80" dy="20px" style="font-weight: 600">' + total + '</tspan>' +
                                    '<tspan x="100" y="120" >Employees</tspan>' +
                                    '</text></svg>');

                            container.appendChild(content.get(0));
                        }
                    })


                    let parentDiv = $("<div />").addClass('row col-md-12 dash-row');
                    //Total Employee
                    {
                        $("<div />").addClass(fvApp == true ? "col-md-2" : "col-md-3").addClass("center").append(
                            $("<div />").addClass("card card-body dashboard-card-active dashboard-btn").append(
                                $("<div />").addClass("card-text").append(
                                    $("<i />").addClass("fas fa-users").addClass("pr-2")
                                ).append(
                                    $("<a />").attr("href", "javascript:void(0)").text(localizer("Total Employee") + ' :' + response.GraphDetail[0].TotalEmployee)
                                )
                            ).on("click", function () {
                                $("#attDetail").dxDataGrid('instance').option("dataSource", response.AttendaceDetail);
                            })
                        ).appendTo(parentDiv);
                    }
                    //Present
                    {
                        $("<div />").addClass(fvApp == true ? "col-md-2" : "col-md-3").addClass("center").append(
                            $("<div />").addClass("card card-body dashboard-btn").append(
                                $("<div />").addClass("card-text").append(
                                    $("<i />").addClass("fa fa-user").addClass("pr-2")
                                ).append(
                                    $("<a />").attr("href", "javascript:void(0)").text(localizer("Present") + ' :' + response.GraphDetail[0].TotalPresent)
                                )
                            ).on("click", function () {
                                $("#attDetail").dxDataGrid('instance').option("dataSource", Enumerable.from(response.AttendaceDetail).where(x => x.Status.startsWith('7')).toArray());

                            })
                        ).appendTo(parentDiv);
                    }
                    //Absent
                    {
                        $("<div />").addClass("col-md-2").addClass("center").append(
                            $("<div />").addClass("card card-body dashboard-btn").append(
                                $("<div />").addClass("card-text").append(
                                    $("<i />").addClass("fa fa-user-times").addClass("pr-2")
                                ).append(
                                    $("<a />").attr("href", "javascript:void(0)").text(localizer("Absent") + ' :' + response.GraphDetail[0].TotalAbsent)
                                )
                            ).on("click", function () {
                                $("#attDetail").dxDataGrid('instance').option("dataSource", Enumerable.from(response.AttendaceDetail).where(x => x.Status.startsWith('12')).toArray());
                            })
                        ).appendTo(parentDiv);
                    }
                    //leave
                    {
                        $("<div />").addClass("col-md-2").addClass("center").append(
                            $("<div />").addClass("card card-body dashboard-btn").append(
                                $("<div />").addClass("card-text").append(
                                    $("<i />").addClass("fas fa-leaf").addClass("pr-2")
                                ).append(
                                    $("<a />").attr("href", "javascript:void(0)").text(localizer("Leave") + ' :' + response.GraphDetail[0].TotalLeave)
                                )
                            ).on("click", function () {
                                $("#attDetail").dxDataGrid('instance').option("dataSource", Enumerable.from(response.AttendaceDetail).where(x => x.Status.startsWith('8')).toArray());
                            })
                        ).appendTo(parentDiv);
                    }
                    //Visit
                    {
                        $("<div />").addClass("col-md-2").addClass("center").append(
                            $("<div />").addClass("card card-body dashboard-btn").append(
                                $("<div />").addClass("card-text").append(
                                    $("<i />").addClass("fa fa-plane").addClass("pr-2")
                                ).append(
                                    $("<a />").attr("href", "javascript:void(0)").text(localizer("Visit") + ' :' + response.GraphDetail[0].TotalVisit)
                                )
                            ).on("click", function () {
                                $("#attDetail").dxDataGrid('instance').option("dataSource", Enumerable.from(response.AttendaceDetail).where(x => x.Status.startsWith('9')).toArray());
                            })
                        ).appendTo(parentDiv);
                    }
                    //Field
                    if (fvApp) {
                        {
                            $("<div />").addClass("col-md-2").addClass("center").append(
                                $("<div />").addClass("card card-body dashboard-btn").append(
                                    $("<div />").addClass("card-text").append(
                                        $("<i />").addClass("fa fa-route").addClass("pr-2")
                                    ).append(
                                        $("<a />").attr("href", "javascript:void(0)").text(localizer("Field") + ' :' + response.GraphDetail[0].TotalField)
                                    )
                                ).on("click", function () {
                                    $("#attDetail").dxDataGrid('instance').option("dataSource", Enumerable.from(response.AttendaceDetail).where(x => x.Status.startsWith('13')).toArray());
                                })
                            ).appendTo(parentDiv);
                        }
                    }
                    //
                    $("#infoDiv").html(parentDiv);

                    $("#attDetail").dxDataGrid({
                        dataSource: response.AttendaceDetail,
                        allowColumnResizing: true,
                        searchPanel: {
                            columnsAutoWidth: true,
                            visible: true,
                            width: 300,
                            placeholder: localizer("Search..."),
                            highlightSearchText: true
                        },
                        showRowLines: true,
                        showBorders: true,
                        columns: [
                            {
                                dataField: "EmployeeNo",
                                visible: false,
                                showInColumnChooser: false
                            },
                            {
                                dataField: 'Level',
                                caption: localizer("Level")
                            },
                            {
                                dataField: 'Designation',
                                caption: localizer("Designation")
                            },
                            {
                                dataField: 'Employee',
                                caption: localizer("Employee"),
                                cellTemplate: function (cellInfo, options) {
                                    $(cellInfo).append(options.data.Employee + ` [` + options.data.EmployeeNo + `]`);
                                }
                            },
                            {
                                dataField: 'CheckIn',
                                caption: localizer("Check In"),
                                cellTemplate: function (cellInfo, options) {
                                    $(cellInfo).append(options.data.CheckIn === null ? '' : options.data.CheckIn);
                                }
                            },
                            {
                                dataField: 'Status',
                                caption: localizer('Remarks'),
                                cellTemplate: function (cellInfo, options) {
                                    let statusData = options.data.Status.split('_');
                                    let statusfirst = statusData[0];
                                    let statustext = statusData[1];
                                    $(cellInfo).append(statusfirst == 7 ? options.data.CheckInRemarks : statustext);
                                }
                            }

                        ],
                        paging: {
                            pageSize: 50
                        },
                        pager: {
                            allowedPageSizes: [50, 100, 150],
                            infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Employees') + ")",
                            showInfo: true,
                            showNavigationButtons: true,
                            showPageSizeSelector: true,
                            visible: true
                        }
                    }).dxDataGrid('instance');
                    $('#dHead').text(response.OfficeDetail);
                    $('#tHead').text(localizer("Today's Attendance"))
                    hideLoader();
                });
            }
        });
    }
};

$(document).ready(function () {
    dashboard.init();
    $(document).on('click', '.dashboard-btn', function () {
        $(".dashboard-btn").removeClass("dashboard-card-active");
        $(this).closest(".dashboard-btn").siblings('.card').removeClass('dashboard-card-active')
        $(this).addClass('dashboard-card-active')
    });
});


