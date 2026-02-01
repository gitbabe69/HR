var rptMonthlySummary = {
    data: [],
    grid: [],
    init: function () {
        $(document).on('click', '[data-nav="monthly-summary-report"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="monthly-summary-report"]');
            common.setTitle(localizer('Monthly Summary Report'));
            rptMonthlySummary.layout();
            $('#btnExcel').exportDataToExcel();
            $('#btnPrint').bindPrintElementEvent(true);
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
                    <div class="col-md-12">
                        <div class="card-body">
                            <form class="form-employee-attendance-summary-search">
                                <div class="row collapse" id="data-collapse">
                                    <div class="form-group col-md-3">
                                        <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer('From Miti')}" id="FromMiti" name="FromMiti" onchange="dateMiti.onDateChange('datefrom')" readonly />
                                    </div>
                                    <div class="form-group col-md-3">
                                        <input type="text" class="form-control form-control-sm mask-np-date " data-label="${localizer('To Miti')}" id="ToMiti" name="ToMiti" onchange="dateMiti.onDateChange('dateto')" readonly/>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Department")}" id="DepartmentId" name="DepartmentId"></select>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Service Type")}" id="ServiceTypeId"></select>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Level")}" id="LevelId"></select>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Designation")}" id="DesignationId">
                                            <option value="">${localizer('-- All --')}</option>
                                        </select>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <label> <input type="checkbox" id="OTList" /> ${localizer("OT Only")} </label>
                                    </div>
                                </div>
                                <div class="row">
                                     <div class="form-group col-md-3">
                                        <Select class="form-control form-control-sm chosen-select" data-label="${localizer("Year")}" id="Year"></Select>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Month")}" id="Month"></select>
                                    </div>
                                        <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}*" id="OfficeId" name="OfficeId"></select>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Employee")}" id="EmployeeId" name="EmployeeId">
                                            <option value="">${localizer("-- Select office first --")}</option>
                                        </select>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="form-group col-md-6" style="margin-top:22px">
                                        <button type="submit" id="submit" class="btn-sm btn btn-primary btn-ticket-report"><i class="fa fa-search"></i></button>`;
        if (permission.hasPermission('Administrator') || permission.hasPermission('OfficeAdministrator') || permission.hasPermission('DepartmentAdministrator')) {
            html += `
                                        <button type="button" class="btn-sm collapsed btn btn-default " data-toggle="collapse" data-target="#data-collapse" aria-expanded="false"><i class="fa fa-filter"></i> ${localizer("Additional search option")}</button>`;
        }
        html +=`                                      
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Employee Attendance Summary Report")}" class="btn-sm btn btn-default" id="btnExcel"><i class="fa fa-file-export"></i> ${localizer("Export in excel")}</button>
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Employee Attendance Summary Report")}" class="btn-sm btn btn-default" id="btnPrint"><i class="fa fa-print"></i> ${localizer("Print")}</button>
                                    </div>
                                </div> 
                            </form>
                            <div class="formappend">
                            </div>
                        </div>
                    </div>
                </div>`;
        common.setWorkspace(html);

        let bodyHtml = "";
        
        bodyHtml =
            `<div class="row">
            <div class="col-lg-12">
                <div class="wrapper wrapper-content animated fadeInDown no-margins no-padding padding-top-md">
                    <div id="divprint" class="ibox-content p-xl no-padding">
                        <div id="printpage" class="dataTable form-inline no-margins table-responsive">
                            <div class="table-responsive">
                                <table class="table table-bordered table-condensed" style="border: 1px solid #CCC;border-collapse: collapse;">
                                    <thead>
                                        <tr>
                                            <td colspan="34" style="text-align:center">
                                                <img src="/common/images/no-image.png" Id ="logo" style="width:60px;height:60px;"/>
                                                <h4 id="reportTitle"></h4>
                                                <h4 id="reportSub1"></h4>
                                                <h5 id="reportSub2"></h5>
                                                <h5 id="reportSub3"></h5>
                                                <h5 id="reportAdd"></h5>
                                                <h5 id="officeName"></h5>
                                                <h5 id="department"></h5>
                                                <h5>${localizer("Monthly Summary Report")} - <span id="fromdate"></span> ${localizer("Date From")} <span id="todate"></span>${localizer("Date To")}</h5>
                                            </td>
                                        </tr> 
                                    </thead>
                                </table>
                                <br />
                                <div class="row" Id="rptMonthlySummary"></div>      
                                <br /><br />
                                <table id="dtDailyAttendance" class="table" >
                                    <thead>
                                        <tr>
                                            <th colspan="3">${localizer("Signature")} </th>
                                            <th colspan="3">${localizer("Signature")} </th>
                                            <th colspan="3">${localizer("Signature")} </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td colspan="3">${localizer("Computer Printer Name :")} ${rptfootNames.printName}</td>
                                            <td colspan="3">${localizer("Recommender Name :")} <span id="rptRecommender">${rptfootNames.recommenderName}</span></td>
                                            <td colspan="3">${localizer("Authenticator Name :")} <span id="rptApprover">${rptfootNames.authenticatorName}</span></td>
                                        </tr>
                                        <tr>
                                            <td colspan="3">${localizer("Designation")} : ${rptfootNames.printDesignation}</td>
                                            <td colspan="3">${localizer("Designation")} : <span id="rptRecommenderPost">${rptfootNames.recommenderDesignation}</span></td>
                                            <td colspan="3">${localizer("Designation")} : <span id="rptApproverPost">${rptfootNames.authenticatorDesignation}</span></td>
                                        </tr>
                                        <tr>
                                            <td colspan="3">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                            <td colspan="3">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                            <td colspan="3">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>`;

         
        $('.formappend').append(bodyHtml);

        let rptMonthlySummaryHtml =
            `<div class="col-md-12">
                                <div class="row">
                                    <div class="col-md-12">
                                        <h4>${localizer("Monthly Summary Report")}</h4>
                                    </div>
                                </div>
                                <div class="table-responsive">
                                    <table class="table table-sm table-hover table-striped table-bordered" id="AttendanceTable">
                                        <thead class="text-black theadlist" data-list="Attendance_Header_List" >
                                            <tr>
                                                <th>${localizer("S.N.")}</th>
                                                <th>${localizer("Name")}</th>
                                                <th>${localizer("Designation") +'/'+ localizer("Level")}</th>
                                                <th>${localizer("Day")}</th>
                                                <th>${localizer("Present")}</th>
                                                <th>${localizer("Absent")}</th>
                                                <th>${localizer("Leave")}</th>
                                                <th>${localizer("Visit")}</th>
                                                <th id="fSec" style="display:none;">${localizer("Field")}</th>
                                                <th>${localizer("Holiday")}</th>
                                                <th>${localizer("WeekEnd")}</th>
                                                <th>${localizer("Pro Days")}</th>
                                                <th>${localizer("Total Days")}</th>
                                                <th>${localizer("O.T.")}</th>
                                            </tr>                                           
                                        </thead>
                                        <tbody data-list="rptMonthlySummary_List" class="MonthlyAttendanceList">
                                            <tr>
                                                <td colspan="13" center>${localizer("Record Not Found")}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>`;
        $('#rptMonthlySummary').append(rptMonthlySummaryHtml);

        common.validateForm('.form-employee-attendance-summary-search');
        $(".chosen-select").chosen({ width: "100%" });
        let nMonth = dateMiti.getMonth();


        fiscalyear.get(function (response) {
            let options = `<option value ="">${localizer("-- Select --")}</option>`;
            (response || []).forEach(x => {
                options += `<option value="${x.Id}" ${x.IsActive ? 'selected' : response.length === 1 ? 'selected' : ''} data-start='${x.Start}'>${x.Name}</option>`;
            });
            $("#Year").html(options).trigger("change");
            $('#Year').trigger('chosen:updated');
        });

        $('#Year').on('change', function () {
            let val = $(this).val();
            if (val) {
                let startDate = $('#Year option:selected').attr("data-start");
                let month = startDate.split('-')[1];
                common.getMonthList('#Month', nMonth, '-- Select --', month);
                $('#Month').trigger('chosen:updated');
            }
        });

        $('#Year, #Month, #OfficeId, #DepartmentId, #ServiceTypeId, #LevelId, #DesignationId').on('change', function () {
            let nYearValue = $('#Year').val();
            let nMonthValue = $('#Month').val();
            let officeId = $('#OfficeId').val();
            let departmentId = $('#DepartmentId').val();
            let serviceTypeId = $('#ServiceTypeId').val();
            let levelId = $('#LevelId').val();
            let designationId = $('#DesignationId').val();

            let changedId = $(this).attr('Id');

            if (changedId === 'LevelId') {
                designation.get(function (dgdata) {
                    $('#DesignationId').loadList({
                        source: (dgdata[0].DesignationDetail || []).filter(x => x.LevelId === parseInt(levelId)),
                        optionalLabel: localizer('-- All --')
                    });
                    $('#DesignationId').trigger('chosen:updated');
                })
            }

            //if (changedId === 'Year' || changedId === 'Month') {
            //    office.get(function (response) {
            //        $("#OfficeId").loadList({
            //            source: response.OfficeDetail,
            //        });
            //        if (response.OfficeDetail !== null && response.OfficeDetail.length === 1) {
            //            $("#OfficeId option:eq(1)").attr("selected", "selected");
            //            $('#OfficeId').trigger('chosen:updated');
            //            $('#OfficeId').trigger('change');
            //        }
            //    }, null, null, nYearValue, nMonthValue);
            //}

            if (!(nYearValue) || !(nMonthValue) || !(officeId)) {
                $('#EmployeeId').empty();
                $('#EmployeeId').append($('<option>', { value: '', text: localizer('-- Select office first --') }, '</option>'))
                $('#EmployeeId').trigger('chosen:updated');
                return false;
            }

            $.ajax({
                url: rootPath + "hrm/employee/LoadEmployeeDropdown",
                data: { nYearValue: nYearValue, nMonthValue: nMonthValue, officeId: officeId, departmentId: departmentId, serviceTypeId: serviceTypeId, levelId: levelId, designationId: designationId },
                success: function (response) {
                    common.parseResponse(response, function (response) {
                        window.employeeData = response;
                        $('#EmployeeId').loadList({
                            source: response,
                            employeeDD: true,
                            optionalLabel: response.length === 0 ? localizer('-- No employee found --') : response.length === 1 ? false : localizer('-- All --')
                        })
                        if (response.length === 1) {
                            $('#EmployeeId option:eq(1)').attr('selected', 'selected');
                            $('#EmployeeId').trigger('chosen:updated');
                        }
                    });
                }
            })
        });

        office.get(function (response) {
            $("#OfficeId").loadList({
                source: response.OfficeDetail,
                optionalLabel: localizer('-- All --')
            });
            if (response.OfficeDetail.length === 1) {
                $("#OfficeId option:eq(1)").attr("selected", "selected");
                $('#OfficeId').trigger('chosen:updated');
                $('#OfficeId').trigger('change'); 
            }
        });

        commonCall.setupOfficeDepartmentFilter('#OfficeId', '#DepartmentId');

        serviceType.get(function (response) {
            $("#ServiceTypeId").loadList({
                source: response[0].ServiceTypeDetail,
                optionalLabel: localizer('-- All --')
            });
        });

        level.get(function (response) {
            $("#LevelId").loadList({
                source: response,
                optionalLabel: localizer('-- All --')
            });
        });

        $('.form-employee-attendance-summary-search').getReportData({
            beforeSend: function () {
                var year = $("#Year").val();
                var month = $("#Month").val();
                var officeId = $("#OfficeId").val();
               // var employeeid = $("#EmployeeId").val();
                if (year === "" || month === "" ) {
                    $.alert({
                        type: 'red',
                        icon: 'fas fa-exclamation',
                        title: '',
                        content: `<h4>${localizer("Please select year and month !")}</h4>`
                    });
                    return false;
                }
                if (!officeId) {
                    $.alert({
                        type: 'red',
                        icon: 'fas fa-exclamation',
                        title: '',
                        content: `<h4>${localizer("Please select office first !")}</h4>`
                    });
                    return false;
                }
                showLoader();
                return true;
            },
            url: rootPath + 'hrm/report/getMonthlySummaryreport',
            method: 'post',
            onSuccess: function (response) {

                //let res = JSON.parse(response.Response);
                //console.log(res);

                common.parseResponse(response, function (response) {
                    let data = response[0].monthlyAttendanceSummaryReport[0];
                    let fvApp = response[0].Permission[0].FVApp;
                    let attSummaryData = data?.AttendanceSumary ?? {};

                    if (fvApp) {
                        $("#fSec").show();
                    }
                    //Header
                    $("#logo").attr('src', getFinalfilePath(data.BasicDetail[0].Logo));
                    $("#reportTitle").text(data.BasicDetail[0].ReportTitle);
                    $("#reportSub1").text(data.BasicDetail[0].ReportSub1);
                    $("#reportSub2").text(data.BasicDetail[0].ReportSub2);
                    $("#reportSub3").text(data.BasicDetail[0].ReportSub3);
                    $("#reportAdd").text(data.BasicDetail[0].ReportAdd);
                    $("#officeName").text(data.AttendanceSumary[0].Office);
                    $("#rptRecommender").text(data.BasicDetail[0].RptRecommender);
                    $("#rptRecommenderPost").text(data.BasicDetail[0].RptRecommenderPost);
                    $("#rptApprover").text(data.BasicDetail[0].RptApprover);
                    $("#rptApproverPost").text(data.BasicDetail[0].RptApproverPost);
                    $("#fromdate").text(dateMiti.getMiti(data.BasicDetail[0].FromDate));
                    $("#todate").text(dateMiti.getMiti(data.BasicDetail[0].ToDate)); 
                    $("#department").text(data.BasicDetail[0].Department); 

                    //data.monthlyAttendanceSummaryReport[0].AttendanceSumary[0].EmployeeName;


                    rptMonthlySummary.filterData = function (data, { showOTOnly = false } = {}) {

                        if (showOTOnly) {
                            return data.filter(item => item.OTEnabled);
                        }
                        return data;
                    };

                    rptMonthlySummary.renderTable = function (data) { 
                        let monthlySummaryHtml = "";
                        for (let i = 0; i < data.length; i++) {
                            
                            monthlySummaryHtml += `
                                <tr>
                                    <td>${i + 1}</td>
                                    <td onclick="rptMonthlySummary.showDetailOnClick('${data[i].EmployeeId}', '${data[i].OTEnabled ? data[i].Ot : ''}')"
                                        style="color:#0645AD;cursor:pointer;">
                                        ${data[i].EmployeeName} [${data[i].EmployeeNo}]
                                    </td>
                                    <td>${data[i].DesignationName}/${data[i].LevelName}</td>
                                    <td>${data[i].TotalDays}</td>
                                    <!-- <td>${data[i].DaysMinusPendingStatus}</td> -->
                                    <td>${data[i].TotalPresentCount}</td>
                                    <td>${data[i].TotalAbsent}</td>
                                    <td>${data[i].TotalLeaveCount}</td>
                                    <td>${data[i].TotalVisitCount}</td>
                                    ${fvApp ? `<td>${data[i].TotalFieldCount}</td>` : ""}
                                    <td>${data[i].TotalHolidaysCount}</td>
                                    <td>${data[i].TotalWeekOffCount}</td>
                                    <td>${data[i].MotivationAllowanceEnabled ? data[i].TotalDays - data[i].TotalLeaveCount - data[i].TotalAbsent - data[i].MotivationRemoveDaysCount : ''}</td>
                                    <td>${data[i].TotalDays - data[i].TotalAbsent - data[i].MotivationRemoveDaysCount}</td>
                                    <td>${data[i].OTEnabled ? common.decimalHours(data[i].Ot) : ''}</td>
                                </tr>
                            `;
                        }
                        $('[data-list="rptMonthlySummary_List"]').html(monthlySummaryHtml);
                    }

                    rptMonthlySummary.fullData = [...attSummaryData];
                    rptMonthlySummary.filteredData = [...attSummaryData]; 

                    let showOTOnly = $('#OTList').is(':checked');

                    rptMonthlySummary.filteredData =
                        rptMonthlySummary.filterData(rptMonthlySummary.fullData, { showOTOnly });

                    rptMonthlySummary.renderTable(rptMonthlySummary.filteredData);


                });
                hideLoader();
            },

           
        });
    },
    showDetailOnClick: (EmployeeId, total) => {

        var fromDate = $("#fromdate").text();
        var toDate = $("#todate").text();

        $.post(
            rootPath + 'hrm/report/GetMonthlyDetailReportForEmployee',
            {
                employeeId: EmployeeId,
                officeId: $("#OfficeId").val(),
                DateFrom: fromDate,
                DateTo: toDate


            },
            function (response) {

                let emp = rptMonthlySummary.fullData.find(x => x.EmployeeId == EmployeeId);
                let tableContent = `
                                <table class="table table-bordered table-striped table-hover">
                                    <thead class="thead-dark">
                                    <tr>
                                        <th>Shift</th>
                                        <th>Work Date</th>
                                        <th>Shift Start</th>
                                        <th>Shift End</th>
                                        <th>Check In</th>
                                        <th>Check Out</th>
                                        <th>Overtime Hours</th>
                                        <th>Status</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                        ${response.map(item => `
                                            <tr class="${ item.IsLateIn && item.IsEarlyOut ? 'tr-both' : item.IsLateIn ? 'tr-late' : item.IsEarlyOut ? 'tr-early' : '' }">
                                            <td>${item.ShiftName}</td>
                                            <td>${item.WorkDate} ${localizer(item.WkDay)}</td>
                                            <td>${item.ShiftStartTime}</td>
                                            <td>${item.ShiftEndTime}</td>
                                            <td>${item.CheckIn}</td>
                                            <td>${item.CheckOut}</td>
                                            <td>${item.OverTimeHours}</td>
                                            <!-- <td>${item.Holiday}</td> -->
                                            <td>${item.DayStatus}</td>
                                        </tr>
                                        `).join('')}
                                        <tr>
                                            <td colspan="6">${localizer("Total")}</td>
                                            <td>${total}</td>
                                            <td></td>
                                        </tr>
                                    </tbody>
                                </table>
                    `;

                $.confirm({
                    closeIcon: true,
                    type: 'purple',
                    columnClass: 'col-md-12',
                    title: localizer("Over Time Attendance Detail"),
                    content: tableContent,
                    buttons: {
                        cancel: {},
                        print: {
                            action: function () {

                                let detailHeader = `<tr class="dynamic-detail-header">
                                      
                                    <td colspan="6">${localizer("Employee")} : ${emp.EmployeeName} [${emp.EmployeeNo}]</td>
                                    <td colspan="6">${localizer("Service Type")} : ${emp.ServiceTypeName}</td>
                                    <td colspan="6">${localizer("Designation")} : ${emp.DesignationName}</td>
                                    <td colspan="6">${localizer("Level")} : ${emp.LevelName}</td>
                                    
                                </tr>
                                `;

                                //$("#divprint table thead").append(detailHeader);
                              
                                let originalHtml = $('#rptMonthlySummary').html();
                                $('#rptMonthlySummary').html(tableContent);
                                $("#divprint .table-responsive table").first().find("thead").append(detailHeader);

                                $('#divprint').printThis({
                                    afterPrint: function () {
                                        $('#rptMonthlySummary').html(originalHtml);
                                        $(".dynamic-detail-header").remove();
                                    
                                    }
                                });
                                return false;
                            }
                        }

                    }
                });
            }
        ).fail(function (xhr, status, error) {
            console.error("Error:", error);
            alert("Failed to load employee details. Please try again.");
        });
        
    }
}
$(document).on('change', '#OTList', function () {
    let showOTOnly = $(this).is(':checked');

    if (rptMonthlySummary.fullData) {
        rptMonthlySummary.filteredData =
            rptMonthlySummary.filterData(rptMonthlySummary.fullData, { showOTOnly });

        rptMonthlySummary.renderTable(rptMonthlySummary.filteredData);
    }
});

$(document).ready(function () {
    rptMonthlySummary.init();
});
