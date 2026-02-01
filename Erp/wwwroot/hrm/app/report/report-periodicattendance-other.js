var employeePAOther = {
    init: function () {
        $(document).on('click', '[data-nav="employee-periodic-attendance"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="employee-periodic-attendance"]');
            common.setTitle(localizer("Periodic Attendance Report"));
            employeePAOther.layout();
            $('#btnExcel').exportDataToExcel();
            $('#btnPrint').bindPrintElementEvent();
            
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
                    <div class="col-md-12">
                        <div class="card-body">
                            <form class="form-periodic-search">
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
                                            <option value="">${localizer('-- All --')}</option>
                                        </select>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="form-group col-md-3">
                                        <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer('From Miti')}" id="FromMiti" name="DateFrom" />
                                    </div>
                                    <div class="form-group col-md-3">
                                        <input type="text" class="form-control form-control-sm mask-np-date " data-label="${localizer('To Miti')}" id="ToMiti" name="DateTo"/>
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
                                        <button type="submit" id="submit" class="btn-sm btn btn-primary btn-ticket-report"><i class="fa fa-search"></i></button>`;
        if (permission.hasPermission('Administrator') || permission.hasPermission('OfficeAdministrator') || permission.hasPermission('DepartmentAdministrator')) {
            html += `
                                        <button type="button" class="btn-sm collapsed btn btn-default " data-toggle="collapse" data-target="#data-collapse" aria-expanded="false"><i class="fa fa-filter"></i> ${localizer("Additional search option")}</button>`;
        }
        html +=`                                     
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Periodic Attendance Report")}" class="btn-sm btn btn-default" id="btnExcel"><i class="fa fa-file-export"></i> ${localizer("Export in excel")}</button>
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Periodic Attendance Report")}" class="btn-sm btn btn-default" id="btnPrint"><i class="fa fa-print"></i> ${localizer("Print")}</button>
                                    </div>
                                </div> 
                            </form>
                            <div class="formappend"></div>
                        </div>
                    </div>
                </div>`;
        common.setWorkspace(html);
        let bodyHtml = "";

        const tenantName = window.appConfig?.tenantName?.toLowerCase();

        if (tenantName === "nepalgunjmun") {
            bodyHtml =
                `<div class="row">
                <div class="col-lg-12">
                    <div class="wrapper wrapper-content animated fadeInDown no-margins no-padding padding-top-md">
                        <div id="divprint" class="ibox-content p-xl no-padding">
                            <div id="printpage" class="dataTable form-inline no-margins table-responsive">
                                <div class="table-responsive">
                                    <table class="table table-bordered table-condensed" style="border:0">
                                        <thead>
                                            <tr class="no-borders bg-white">
                                                <td colspan="9" class="no-borders bg-white text-center">
                                                    <img src="/common/images/no-image.png" Id ="logo" style="width:60px;height:60px;"/>
                                                    <h4 id="reportTitle"></h4>
                                                    <h4 id="reportSub1"></h4>
                                                    <h5 id="reportSub2"></h5>
                                                    <h5 id="reportSub3"></h5>
                                                    <h5 id="reportAdd"></h5>
                                                    <h5>${localizer("Periodic Attendance Report")}</h5>
                                                    <h5><span id="fromdate"></span> ${localizer("Date From")} <span id="todate"></span>${localizer("Date To")}</h5>
                                                    <h5>${localizer("Employee Name")}:  <span id="employee"></span></h5>
                                                </td>
                                            </tr>
                                    </table>
                                            
                                    <br />
                                    <div class="row" Id="attendanceSummary"></div>
                                    <br /><br />
                                    <table id="" class="table">
                                        <thead>
                                            <tr>
                                                <th>${localizer("Signature")} </th>
                                                <th>${localizer("Signature")} </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td>${localizer("Prepared/Printed by :")} ${rptfootNames.printName}</td>
                                                <td>${localizer("Authenticator Name :")} <span id="rptApprover">${rptfootNames.authenticatorName}</span></td>
                                            </tr>
                                            <tr>
                                                <td>${localizer("Designation")} : ${rptfootNames.printDesignation}</td>
                                                <td>${localizer("Designation")} : <span id="rptApproverPost">${rptfootNames.authenticatorDesignation}</span></td>
                                            </tr>
                                            <tr>
                                                <td>${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                <td>${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>`;
        } else {
            bodyHtml =
                `<div class="row">
                <div class="col-lg-12">
                    <div class="wrapper wrapper-content animated fadeInDown no-margins no-padding padding-top-md">
                        <div id="divprint" class="ibox-content p-xl no-padding">
                            <div id="printpage" class="dataTable form-inline no-margins table-responsive">
                                <div class="table-responsive">
                                    <table class="table table-bordered table-condensed" style="border:0">
                                        <thead>
                                            <tr class="no-borders bg-white">
                                                <td colspan="9" class="no-borders bg-white text-center">
                                                    <img src="/common/images/no-image.png" Id ="logo" style="width:60px;height:60px;"/>
                                                    <h4 id="reportTitle"></h4>
                                                    <h4 id="reportSub1"></h4>
                                                    <h5 id="reportSub2"></h5>
                                                    <h5 id="reportSub3"></h5>
                                                    <h5 id="reportAdd"></h5>
                                                    <h5>${localizer("Periodic Attendance Report")}</h5>
                                                    <h5><span id="fromdate"></span> ${localizer("Date From")} <span id="todate"></span>${localizer("Date To")}</h5>
                                                    <h5>${localizer("Employee Name")}:  <span id="employee"></span></h5>
                                                </td>
                                            </tr>
                                    </table>
                                            
                                    <br />
                                    <div class="row" Id="attendanceSummary"></div>
                                    <br /><br />
                                    <table id="" class="table">
                                        <thead>
                                            <tr>
                                                <th>${localizer("Signature")} </th>
                                                <th>${localizer("Signature")} </th>
                                                <th>${localizer("Signature")} </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td>${localizer("Computer Printer Name :")} ${rptfootNames.printName}</td>
                                                <td>${localizer("Recommender Name :")} <span id="rptRecommender">${rptfootNames.recommenderName}</span></td>
                                                <td>${localizer("Authenticator Name :")} <span id="rptApprover">${rptfootNames.authenticatorName}</span></td>
                                            </tr>
                                            <tr>
                                                <td>${localizer("Designation")} : ${rptfootNames.printDesignation}</td>
                                                <td>${localizer("Designation")} : <span id="rptRecommenderPost">${rptfootNames.recommenderDesignation}</span></td>
                                                <td>${localizer("Designation")} : <span id="rptApproverPost">${rptfootNames.authenticatorDesignation}</span></td>
                                            </tr>
                                            <tr>
                                                <td>${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                <td>${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                <td>${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>`;
        }

         
        $('.formappend').append(bodyHtml);

        let attendanceSummary =
            `<div class="col-md-12">
                                <div class="row">
                                    <div class="col-md-12">
                                        <h4>${localizer("Attendance List")}</h4>
                                    </div>
                                </div>
                                <div class="table-responsive">
                                    <table class="table table-sm table-hover table-striped table-bordered" id="AttendanceTable">
                                        <thead class="text-black theadlist" data-list="Attendance_Header_List" >
                                            <tr>
                                                <th rowspan="2">${localizer("Date")}</th>
                                                <th rowspan="2">${localizer("Day")}</th>
                                                <th rowspan="2" Center>${localizer("Shift")}</th>
                                                <th colspan="2" Center>${localizer("Time")}</th>
                                                <th colspan="2" Center>${localizer("Remarks")}</th>
                                                <th rowspan="2">${localizer("Total Hour Worked")}</th>
                                                <th rowspan="2">${localizer("Remarks")}</th>
                                            </tr>
                                            <tr>
                                                <th>${localizer("In")}</th>
                                                <th>${localizer("Out")}</th>
                                                <th>${localizer("In")}</th>
                                                <th>${localizer("Out")}</th>
                                            </tr>
                                        </thead>
                                        <tbody data-list="Attendance_List" class="MonthlyAttendanceList">
                                            <tr>
                                                <td colspan="9" center>${localizer("Record Not Found")}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>`;
        $('#attendanceSummary').append(attendanceSummary);

        common.validateForm('.form-periodic-search');

        $(".chosen-select").chosen({ width: "100%" });
        $('#FromMiti, #ToMiti').val(dateMiti.mitiFor());

        $('#FromMiti, #ToMiti, #OfficeId, #DepartmentId, #ServiceTypeId, #LevelId, #DesignationId').on('change', function () {
            let nDateFromValue = $('#FromMiti').val();
            let nDateToValue = $('#ToMiti').val();
            let officeId = $('#OfficeId').val();
            let departmentId = $('#DepartmentId').val();
            let serviceTypeId = $('#ServiceTypeId').val();
            let levelId = $('#LevelId').val();
            let designationId = $('#DesignationId').val();

            let changedId = $(this).attr('Id');
            if (nDateFromValue === '' || nDateToValue === '')
                return false;

            if (changedId === 'LevelId') {
                designation.get(function (dgdata) {
                    $('#DesignationId').loadList({
                        source: (dgdata[0].DesignationDetail || []).filter(x => x.LevelId === parseInt(levelId)),
                        optionalLabel: localizer('-- All --')
                    });
                    $('#DesignationId').trigger('chosen:updated');
                })
            }
            if (changedId === 'FromMiti' || changedId === 'ToMiti') {
                if (nDateFromValue && nDateToValue) {
                    if (nDateFromValue !== nDateToValue) {
                        $("#ToMiti").attr('data-disable-before', nDateFromValue);
                        $("#FromMiti").attr('data-disable-after', nDateToValue);
                        common.initNpDateMask();
                    }
                }
            }

            //if (changedId === 'FromMiti' || changedId === 'ToMiti') {
            //    if (nDateFromValue && nDateToValue) {
            //        office.get(function (response) {
            //            $("#OfficeId").loadList({
            //                source: response.OfficeDetail,
            //            });
            //            if (response.OfficeDetail !== null && response.OfficeDetail.length === 1) {
            //                $("#OfficeId option:eq(1)").attr("selected", "selected");
            //                $('#OfficeId').trigger('chosen:updated');
            //                $('#OfficeId').trigger('change');
            //            }
            //        }, nDateFromValue, nDateToValue, null, null);
            //    }
                
            //}

            if (!(nDateFromValue) || !(nDateToValue) || !(officeId)) {
                $('#EmployeeId').empty();
                $('#EmployeeId').append($('<option>', { value: '', text: localizer('-- Select office first --') }, '</option>'))
                $('#EmployeeId').trigger('chosen:updated');
                return false;
            }

            $.ajax({
                url: rootPath + "hrm/employee/LoadEmployeeDropdown",
                data: { nFromDate: nDateFromValue, nToDate: nDateToValue, officeId: officeId, departmentId: departmentId, serviceTypeId: serviceTypeId, levelId: levelId, designationId: designationId },
                success: function (response) {
                    common.parseResponse(response, function (response) {
                        $('#EmployeeId').loadList({
                            source: response,
                            employeeDD: true,
                            optionalLabel: response.length === 0 ? localizer('-- No employee found --') : response.length === 1 ? false : localizer('-- Select --')
                        })
                        if (response.length === 1) {
                            $('#EmployeeId option:eq(1)').attr('selected', 'selected');
                            $('#EmployeeId').trigger('chosen:updated');
                        }
                    });
                }
            })
        });

        $('#ToMiti').change();

        commonCall.setupOfficeDepartmentFilter('#OfficeId', '#DepartmentId');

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

        office.get(function (response) {
            $("#OfficeId").loadList({
                source: response.OfficeDetail,
            });
            if (response.OfficeDetail.length === 1) {
                $("#OfficeId option:eq(1)").attr("selected", "selected");
                $('#OfficeId').trigger('chosen:updated');
                $('#OfficeId').trigger('change');
            }
        });

        $('.form-periodic-search').getReportData({
            url: rootPath + 'hrm/report/getperiodicotherreport',
            method: 'post',
            beforeSend: function () {
                let nDateFromValue = $('#FromMiti').val();
                let nDateToValue = $('#ToMiti').val();
                var officeId = $("#OfficeId").val();
                var employeeid = $("#EmployeeId").val();
                if (nDateFromValue === '' || nDateToValue === '' || officeId === "" || employeeid === "") {
                    $.alert({
                        type: 'red',
                        icon: 'fas fa-exclamation',
                        title: '',
                        content: `<h4>${localizer("Please select Date, Office and Employee !")}</h4>`
                    });
                    return false;
                }
                showLoader();
                return true;
            },
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    let data = response[0].employeeAttendanceReport[0];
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

                    $("#rptRecommender").text(data.BasicDetail[0].RptRecommender);
                    $("#rptRecommenderPost").text(data.BasicDetail[0].RptRecommenderPost);
                    $("#rptApprover").text(data.BasicDetail[0].RptApprover);
                    $("#rptApproverPost").text(data.BasicDetail[0].RptApproverPost);

                    let attSummaryHtml = ``;
                    let attSummaryData = Enumerable.from(data.AttendanceSummary).toArray();
                    if (attSummaryData === null) {
                        attSummaryHtml +=
                            `<tr>
                                <td colspan="9" center>${localizer('Record Not Found')}</td>
                            </tr>`;
                    }
                    else {
                        let attSummDataCount = attSummaryData.length;
                        for (let asd = 0; asd < attSummDataCount; asd++) {
                            let txtCheckInRemarks = '';
                            let txtCheckOutRemarks = '';
                            let weekName = common.getWeek(attSummaryData[asd].WeekDay);

                            let statusData = (attSummaryData[asd].Status).split('_');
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

                            if (attSummaryData[asd].CheckInRemarks !== null) {
                                let CheckInRemarksData = (attSummaryData[asd].CheckInRemarks).split('_');
                                txtCheckInRemarks = CheckInRemarksData[0];

                            }
                            if (attSummaryData[asd].CheckOutRemarks !== null) {
                                let CheckOutRemarksData = (attSummaryData[asd].CheckOutRemarks).split('_');
                                txtCheckOutRemarks = CheckOutRemarksData[0];
                            }

                            let workHR = calculateWorkTime(attSummaryData[asd].WorkedHour)
                            attSummaryHtml +=
                                `<tr style="background-color:${color}">
                                    <td>${dateMiti.getMiti(attSummaryData[asd].Date)}</td>
                                    <td>${weekName}</td>
                                    <td>${attSummaryData[asd].ShiftTime}</td>
                                    <td>${attSummaryData[asd].CheckIn == null ? '' : attSummaryData[asd].CheckIn}</td>
                                    <td>${attSummaryData[asd].CheckOut == null ? '' : attSummaryData[asd].CheckOut}</td>
                                    <td>${status !== '10' ? txtCheckInRemarks : ''}<br/>
                                    <span>${attSummaryData[asd].InRemarks}  </span>
                                </td>
                                    <td>${status !== '10' ? txtCheckOutRemarks : ''}<br/>
                                        <span>${attSummaryData[asd].OutRemarks}</span>
                                    </td>
                                    <td>${workHR}</td>
                                    <td>${text}</td>
                                </tr>`;
                        }
                    }
                    $('[data-list="Attendance_List"]').html(attSummaryHtml);

                });
                hideLoader();
            }
        });
    }
}
$(document).ready(function () {
    employeePAOther.init();
});