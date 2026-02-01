var employeePunchingDetail = {
    init: function () {
        $(document).on('click', '[data-nav="employee-punching-detail-report"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="employee-punching-detail-report"]');
            common.setTitle(localizer('Employee Punching Summary Report'));
            employeePunchingDetail.layout();
            $('#btnExcel').exportDataToExcel();
            $('#btnPrint').bindPrintElementEvent(true);
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
                    <div class="col-md-12">
                        <div class="card-body">
                            <form class="form-employee-punching-detail">

                                <div class="row collapse" id="data-collapse">
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Department")}" id="DepartmentId"></select>
                                    </div> 
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Service Type")}" id="ServiceTypeId"></select>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Level")}" id="LevelId"></select>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Designation")}" id="DesignationId">
                                            <option value="">${localizer("-- All --")}</option>
                                        </select>
                                    </div> 
                                </div>

                                <div class="row">
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Year")}*" id="Year"  name="Year"></select>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Month")}*" id="Month" name="Month"></select>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}*" id="OfficeId" name="OfficeId"></select>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Employee")}*" id="EmployeeId" name="EmployeeId">
                                            <option value="">${localizer("-- Select office first --")}</option>
                                        </select>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="form-group col-md-6" style="margin-top:22px">
                                        <button type="submit" id="submit" class="btn-sm btn btn-primary btn-ticket-report"><i class="fa fa-search"></i></button>`
            ;

                                if (permission.hasPermission('Administrator') || permission.hasPermission('OfficeAdministrator') || permission.hasPermission('DepartmentAdministrator')) {
                                html += `
                                <button type = "button" class="btn-sm collapsed btn btn-default" data-toggle="collapse" data-target="#data-collapse" aria-expanded="false" > <i class="fa fa-filter"></i> ${ localizer("Additional search option") }</button > `;
                                }
                html +=`
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Employee Punching Detail Report")}" class="btn-sm btn btn-default" id="btnExcel"><i class="fa fa-file-export"></i> ${localizer("Export in excel")}</button>
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Employee Punching Detail Report")}" class="btn-sm btn btn-default" id="btnPrint"><i class="fa fa-print"></i> ${localizer("Print")}</button>
                                    </div>
                                </div> 
                            </form>
                            <div class="formappend">
                            </div>
                        </div>
                    </div>
                </div>`
                ;
        common.setWorkspace(html);

        let bodyHtml =
            `<div class="row">
                <div class="col-lg-12">
                    <div class="wrapper wrapper-content animated fadeInDown no-margins no-padding padding-top-md">
                        <div id="divprint" class="ibox-content p-xl no-padding">
                            <div id="printpage" class="dataTable form-inline no-margins table-responsive">
                                <div class="table-responsive">
                                    <table class="table table-bordered table-condensed" style="border:0">
                                        <thead>
                                            <tr class="no-borders bg-white">
                                                <td colspan="9" class="no-borders bg-white" style="text-align:center">
                                                    <img src="/common/images/no-image.png" Id ="logo" style="width:60px;height:60px;"/>
                                                    <h4 id="reportTitle"></h4>
                                                    <h4 id="reportSub1"></h4>
                                                    <h5 id="reportSub2"></h5>
                                                    <h5 id="reportSub3"></h5>
                                                    <h5 id="reportAdd"></h5>
                                                     <h5>${localizer("Employee Punching Summary Report")}</h5>
                                                    <h5><span id="fromdate"></span> ${localizer("Miti From")} <span id="todate"></span>${localizer("Miti To")}</h5>
                                                    
                                                </td>
                                            </tr>

                                            <tr class='no-border-row bg-white'>
                                                <td colspan="9">
                                                    <table class="table no-borders no-margins">
                                                        <tr class="no-border-row">
                                                            <td>${localizer("Employee")} : <span id="employee"></span></td>
                                                            <td>${localizer("Level")} : <span id="level"></span></td>
                                                            <td>${localizer("Designation")} : <span id="designation"></span></td>
                                                        </tr>
                                                    </table>
                                                </td>
                                            </tr>
                                    </table>

                                    <br />
                                    <div class="row" Id="employeePunchingSummary"></div>
                                            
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

        let employeePunchingSummary =
            `<div class="col-md-12">
                <div class="row">
                    <div class="col-md-12">
                        <h4>${localizer("Employee Punching Details")}</h4>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table table-sm table-hover table-striped table-bordered" id="AttendanceTable">
                        <thead class="text-black theadlist" data-list="Attendance_Header_List" >
                            <tr>
                                <th style="width:100px;">${localizer("Date")}</th>
                                <th style="width:80px;">${localizer("Day")}</th>
                                <th style="width:100px;">${localizer("Shift")}</th>
                                <th Center>${localizer("Punching Time")}</th>
                            </tr>                           
                        </thead>
                        <tbody data-list="punching_List" class="punching_List">
                            <tr>
                                <td colspan="4" center>${localizer("Record Not Found")}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>`;
        $('#employeePunchingSummary').append(employeePunchingSummary);

        common.validateForm('.form-employee-punching-detail');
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

        commonCall.setupOfficeDepartmentFilter('#OfficeId', '#DepartmentId');

        $('#Year, #Month, #OfficeId, #DepartmentId, #ServiceTypeId, #LevelId, #DesignationId').on('change', function () {
            let nYearValue = $('#Year').val();
            let nMonthValue = $('#Month').val();
            let officeId = $('#OfficeId').val();
            let departmentId = $('#DepartmentId').val();
            let serviceTypeId = $('#ServiceTypeId').val();
            let levelId = $('#LevelId').val();
            let designationId = $('#DesignationId').val();
            let changedId = $(this).attr('Id');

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

            if (changedId === 'LevelId') {
                designation.get(function (dgdata) {
                    $('#DesignationId').loadList({
                        source: (dgdata[0].DesignationDetail || []).filter(x => x.LevelId === parseInt(levelId)),
                        optionalLabel: localizer('-- All --')
                    });
                    $('#DesignationId').trigger('chosen:updated');
                });
            }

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
                        $('#EmployeeId').loadList({
                            source: response,
                            employeeDD: true,
                            optionalLabel: response.length === 0 ? localizer('-- No employee found --') : response.length === 1 ? false : localizer('-- Select --')
                        });
                        if (response.length === 1) {
                            $('#EmployeeId option:eq(1)').attr('selected', 'selected');
                            $('#EmployeeId').trigger('chosen:updated');
                        }
                    });
                }
            });
        });

        //office.get(function (response) {
        //    $("#OfficeId").loadList({
        //        source: response.OfficeDetail,
        //    });
        //    if (response.OfficeDetail.length === 1) {
        //        $("#OfficeId option:eq(1)").attr("selected", "selected");
        //        $('#OfficeId').trigger('chosen:updated');
        //    }
        //});

        department.get(function (response) {
            $("#DepartmentId").loadList({
                source: response,
                optionalLabel: localizer('-- All --')
            });
        });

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



        $('.form-employee-punching-detail').getReportData({
            url: rootPath + 'hrm/report/getemployeepunchdetailreport',
            method: 'post',
            beforeSend: function () {
                let nDateFromValue = $('#FromMiti').val();
                let nDateToValue = $('#ToMiti').val();
                var officeId = $("#OfficeId").val();
                var employeeId = $("#EmployeeId").val();
                if (nDateFromValue === '' || nDateToValue === '' || officeId === "" || employeeId === "") {
                    $.alert({
                        type: 'red',
                        icon: 'fas fa-exclamation',
                        title: '',
                        content: `<h4>${localizer("Please select Date and Office and Employee !")}</h4>`
                    });
                    return false;
                }
                showLoader();
                return true;
            },
          
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    let data = response[0].employeePunchingDetailReport[0];
                    //Header
                    $("#logo").attr('src', getFinalfilePath(data.BasicDetail[0].Logo));
                    $("#reportTitle").text(data.BasicDetail[0].ReportTitle);
                    $("#reportSub1").text(data.BasicDetail[0].ReportSub1);
                    $("#reportSub2").text(data.BasicDetail[0].ReportSub2);
                    $("#reportSub3").text(data.BasicDetail[0].ReportSub3);
                    $("#reportAdd").text(data.BasicDetail[0].ReportAdd);
                    $("#fromdate").text(dateMiti.getMiti(data.BasicDetail[0].FromDate));
                    $("#todate").text(dateMiti.getMiti(data.BasicDetail[0].ToDate));
                    $("#employee").text(data.BasicDetail[0].EmployeeName + ' [' + data.BasicDetail[0].EmployeeNo + ']');
                    $("#level").text(data.BasicDetail[0].LevelName);
                    $("#designation").text(data.BasicDetail[0].DesignationName);
                    $("#rptRecommender").text(data.BasicDetail[0].RptRecommender);
                    $("#rptRecommenderPost").text(data.BasicDetail[0].RptRecommenderPost);
                    $("#rptApprover").text(data.BasicDetail[0].RptApprover);
                    $("#rptApproverPost").text(data.BasicDetail[0].RptApproverPost);
                   
                    let punchingSummaryHtml = ``;
                    let punchingSummaryData = Enumerable.from(data.PunchedSummary).toArray();
                    if (punchingSummaryData === null) {
                        punchingSummaryHtml +=
                            `<tr>
                                <td colspan="4" center>${localizer('Record Not Found')}</td>
                            </tr>`;
                    }
                    else {
                        let punchingSummaryDataCount = punchingSummaryData.length;
                        for (let asd = 0; asd < punchingSummaryDataCount; asd++) {
                            let statusData = (punchingSummaryData[asd].Status).split('_');
                            let status = statusData[0];
                            let text = statusData[1];
                            var color;
                            switch (status) {
                                case '0':
                                case '4':
                                case '5':
                                case '6':
                                case '14':
                                case '15':
                                case '16':
                                case '17':
                                case '18':
                                    color = '#7F8C8D';
                                    break;
                                case '1':
                                case '2':
                                case '3':
                                    color = '#45B39D';
                                    break;
                                case '8':
                                    color = '#23C6C8';
                                    break;
                                case '9':
                                    color = '#F8AC59';
                                    break;
                                case '10':
                                    color = '#52BE80';
                                    break;
                                case '11':
                                    color = '#0e9aef';
                                    break;
                                default:
                                    color = '';
                                    break;

                            }
                            let weekName = common.getWeek(punchingSummaryData[asd].WeekDay);
                            //console.log(weekName);
                            punchingSummaryHtml +=
                                `<tr style="background-color:${color}">
                                    <td>${dateMiti.getMiti(punchingSummaryData[asd].Date)}</td>
                                    <td>${weekName}</td>
                                    <td center>${punchingSummaryData[asd].ShiftTime}</td>
                                    <td center>${punchingSummaryData[asd].PunchedTime}</td>
                                   
                                </tr>`;
                        }
                    }
                    $('[data-list="punching_List"]').html(punchingSummaryHtml);
                });
                hideLoader();
            }
        });
    }
}
$(document).ready(function () {
    employeePunchingDetail.init();
})