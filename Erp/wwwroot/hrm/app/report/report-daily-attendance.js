var dailyAttendance = {
    data: [],
    grid: [],
    dataList: [],
    init: function () {
        $(document).on('click', '[data-nav="daily-attendance"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="daily-attendance"]');
            common.setTitle(localizer('Daily Attendance Report'));
            dailyAttendance.layout();
            $('#btnExcel').exportDataToExcel();
            $('#btnPrint').bindPrintElementEvent();
            
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
            <div class="col-md-12">
                <div class="card-body">
                    <form class="form-daily-attendance-search ">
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
                                <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer("Date")}" id="Date" />
                            </div>
                            <div class="form-group col-md-3">
                                <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}" id="OfficeId"></select>
                            </div>                            
                            <div class="form-group col-md-3">
                                <select class="form-control form-control-sm chosen-select" data-label="${localizer("Employee")}" id="EmployeeId">
                                    <option value="">${localizer("-- Select office first --")}</option>
                                </select>
                            </div>
                            <div class="form-group col-md-3">
                                <select class="form-control form-control-sm chosen-select" data-label="${localizer("Status")}" id="StatusId">
                                    <option value="1">${localizer("-- All --")}</option>
                                    <option value="2">${localizer("Present")}</option>
                                    <option value="3">${localizer("Absent")}</option>                                    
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
                                <button type="button" data-print-element="#divprint" data-report-title="${localizer("Daily Attendance Report")}" class="btn-sm btn btn-default" id="btnExcel"><i class="fa fa-file-export"></i> ${localizer("Export in excel")}</button>
                                <button type="button" data-print-element="#divprint" data-report-title="${localizer("Daily Attendance Report")}" class="btn-sm btn btn-default" id="btnPrint"><i class="fa fa-print"></i> ${localizer("Print")}</button>
                            </div>
                        </div>
                    </form>
                    <div class="formappend">
                        
                    </div>                                      
                </div>  
            </div>
        </div>
         `;
        common.setWorkspace(html);

        let bodyHtml = "";

        const tenantName = window.appConfig?.tenantName?.toLowerCase();

        if (tenantName === "nepalgunjmun") {
            bodyHtml = `<div class="row">
                        <div class="col-lg-12">
                            <div class="wrapper wrapper-content animated fadeInDown no-margins no-padding padding-top-md">
                                <div id="divprint" class="ibox-content p-xl no-padding">
                                    <div id="printpage" class="dataTable form-inline no-margins table-responsive">
                                        <div class="table-responsive">
                                            <table class="table table-bordered table-condensed" style="border: 1px solid #CCC;border-collapse: collapse;">
                                                <tbody>
                                                    <tr>
                                                        <td colspan="11" style="text-align:center;">
                                                            <h5 class="pull-right" style="text-align:right"> वि.हा.प्र:अनुसूची-६</h5>
                                                            <img src="/common/images/no-image.png" Id ="logo" style="width:60px;height:60px;"/>
                                                            <h4 id="reportTitle"></h4>
                                                            <h4 id="reportSub1"></h4>
                                                            <h5 id="reportSub2"></h5>
                                                            <h5 id="reportSub3"></h5>
                                                            <h5 id="reportAdd"></h5>
                                                            <h5>${localizer("Daily Attendance Report")}</h5>
                                                            <h5 id="datetime"></h5>
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td colspan="3">${localizer("Date")} : <span id="Selecteddate"></span></td>
                                                        <td colspan="2">${localizer("Office")} : <span id="office"></span></td>
                                                        <td colspan="3">${localizer("Service Type")} : <span id="service"></span></td>
                                                        <td colspan="3">${localizer("Department")} : <span id="department"></span></td>
                                                    </tr>
                                                    <tr>
                                                        <td colspan="3">${localizer("Level")} : <span id="level"></span></td>
                                                        <td colspan="2">${localizer("Designation")} : <span id="designation"></span></td>
                                                        <td colspan="3">${localizer("Employee")} : <span id="employee"></span></td>
                                                        <td colspan="3"></td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                            <div class="row" Id ="attendanceSummary"></div>
                                            <br/><br/>
                                            <table id="dtDailyAttendance" class="table  ">
                                                <thead>
                                                    <tr>
                                                        <th></th>
                                                         <th colspan="4">${localizer("Signature")} </th>
                                                         <th colspan="4">${localizer("Signature")} </th>
                                                        <th></th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                     <tr>
                                                        <td></td>
                                                        <td colspan="4">${localizer("Prepared/Printed by :")} ${rptfootNames.printName}</td>
                                                        <td colspan="4">${localizer("Authenticator Name :")} <span id="rptApprover">${rptfootNames.authenticatorName}</span></td>
                                                        <td></td>
                                                    </tr>
                                                    <tr>
                                                        <td></td>
                                                        <td colspan="4">${localizer("Designation")} : ${rptfootNames.printDesignation}</td>
                                                        <td colspan="4">${localizer("Designation")} : <span id="rptApproverPost">${rptfootNames.authenticatorDesignation}</span></td>
                                                        <td></td>
                                                    </tr>
                                                    <tr>
                                                        <td></td>
                                                        <td colspan="4">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                        <td colspan="4">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                        <td></td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>                 
                `;

        } else {   
         bodyHtml = `<div class="row">
                        <div class="col-lg-12">
                            <div class="wrapper wrapper-content animated fadeInDown no-margins no-padding padding-top-md">
                                <div id="divprint" class="ibox-content p-xl no-padding">
                                    <div id="printpage" class="dataTable form-inline no-margins table-responsive">
                                        <div class="table-responsive">
                                            <table class="table table-bordered table-condensed" style="border: 1px solid #CCC;border-collapse: collapse;">
                                                <tbody>
                                                    <tr>
                                                        <td colspan="11" style="text-align:center;">
                                                            <h5 class="pull-right" style="text-align:right"> वि.हा.प्र:अनुसूची-६</h5>
                                                            <img src="/common/images/no-image.png" Id ="logo" style="width:60px;height:60px;"/>
                                                            <h4 id="reportTitle"></h4>
                                                            <h4 id="reportSub1"></h4>
                                                            <h5 id="reportSub2"></h5>
                                                            <h5 id="reportSub3"></h5>
                                                            <h5 id="reportAdd"></h5>
                                                            <h5>${localizer("Daily Attendance Report")}</h5>
                                                            <h5 id="datetime"></h5>
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td colspan="3">${localizer("Date")} : <span id="Selecteddate"></span></td>
                                                        <td colspan="2">${localizer("Office")} : <span id="office"></span></td>
                                                        <td colspan="3">${localizer("Service Type")} : <span id="service"></span></td>
                                                        <td colspan="3">${localizer("Department")} : <span id="department"></span></td>
                                                    </tr>
                                                    <tr>
                                                        <td colspan="3">${localizer("Level")} : <span id="level"></span></td>
                                                        <td colspan="2">${localizer("Designation")} : <span id="designation"></span></td>
                                                        <td colspan="3">${localizer("Employee")} : <span id="employee"></span></td>
                                                        <td colspan="3"></td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                            <div class="row" Id ="attendanceSummary"></div>
                                            <br/><br/>
                                            <table id="dtDailyAttendance" class="table  ">
                                                <thead>
                                                    <tr>
                                                        <th></th>
                                                        <th colspan="3">${localizer("Signature")} </th>
                                                        <th colspan="3">${localizer("Signature")} </th>
                                                        <th colspan="3">${localizer("Signature")} </th>
                                                        <th></th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                     <tr>
                                                        <td></td>
                                                        <td colspan="3">${localizer("Computer Printer Name :")} ${rptfootNames.printName}</td>
                                                        <td colspan="3">${localizer("Recommender Name :")} <span id="rptRecommender">${rptfootNames.recommenderName}</span></td>
                                                        <td colspan="3">${localizer("Authenticator Name :")} <span id="rptApprover">${rptfootNames.authenticatorName}</span></td>
                                                        <td></td>
                                                    </tr>
                                                    <tr>
                                                        <td></td>
                                                        <td colspan="3">${localizer("Designation")} : ${rptfootNames.printDesignation}</td>
                                                        <td colspan="3">${localizer("Designation")} : <span id="rptRecommenderPost">${rptfootNames.recommenderDesignation}</span></td>
                                                        <td colspan="3">${localizer("Designation")} : <span id="rptApproverPost">${rptfootNames.authenticatorDesignation}</span></td>
                                                        <td></td>
                                                    </tr>
                                                    <tr>
                                                        <td></td>
                                                        <td colspan="3">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                        <td colspan="3">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                        <td colspan="3">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                        <td></td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>                 
                `;

        }
        $('.formappend').append(bodyHtml);

        let attendanceSummary =
            `<div class="col-md-12">
                <div class="table-responsive">
                    <table class="table table-sm table-hover table-striped table-bordered">
                        <thead class="text-black theadlist" data-list="AttendanceDetail_Header_List">
                            <tr>
                                <th rowspan="2">${localizer("S.N.")}</th>
                                <th rowspan="2">${localizer("Level")}</th>
                                <th rowspan="2">${localizer("Designation")}</th>
                                <th rowspan="2">${localizer("Employee")}</th>
                                <th rowspan="2">${localizer("Shift")}</th>
                                <th colspan="2">${localizer("Time")}</th>
                                <th colspan="2">${localizer("Remarks")}</th>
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
                        <tbody data-list="AttendanceDetail_List" id="AttendanceDetail_List">
                            <tr>
                                <td colspan="11" center>${localizer("Record Not Found")}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>`;
        $('#attendanceSummary').append(attendanceSummary);

        common.validateForm('.form-daily-attendance-search');
        $(".chosen-select").chosen({ width: "100%" });
        $('#Date').val(dateMiti.mitiFor());

        office.get(function (response) {
            $("#OfficeId").loadList({
                source: response.OfficeDetail,
            });
            if (response.length === 1) {
                $("#OfficeId option:eq(1)").attr("selected", "selected");
                $('#OfficeId').trigger('chosen:updated');
                $('#OfficeId').trigger('change');
            }
        });

        commonCall.setupOfficeDepartmentFilter('#OfficeId', '#DepartmentId');


        $('#Date, #OfficeId, #DepartmentId, #ServiceTypeId, #LevelId, #DesignationId').on('change', function () {
            let nDateValue = $('#Date').val();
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
                });
            }


            //if (changedId === 'Date') {
            //    office.get(function (response) {
            //        $("#OfficeId").loadList({
            //            source: response.OfficeDetail,
            //        });
            //        if (response.OfficeDetail !== null && response.OfficeDetail.length === 1) {
            //            $("#OfficeId option:eq(1)").attr("selected", "selected");
            //            $('#OfficeId').trigger('chosen:updated');
            //            $('#OfficeId').trigger('change');
            //        }
            //    }, nDateValue, nDateValue, null, null);
            //}

            if (!(nDateValue) || !(officeId)) {
                $('#EmployeeId').empty();
                $('#EmployeeId').append($('<option>', { value: '', text: localizer('-- Select office first --') }, '</option>'))
                $('#EmployeeId').trigger('chosen:updated');
                return false;
            }

            $.ajax({
                url: rootPath + "hrm/employee/LoadEmployeeDropdown",
                data: { nDateValue: nDateValue, officeId: officeId, departmentId: departmentId, serviceTypeId: serviceTypeId, levelId: levelId, designationId: designationId },
                success: function (response) {
                    common.parseResponse(response, function (response) {
                        $('#EmployeeId').loadList({
                            source: response,
                            employeeDD: true,
                            optionalLabel: response.length === 0 ? localizer('-- No employee found --') : response.length === 1 ? false : localizer('-- All --')
                        });
                        if (response.length === 1) {
                            $('#EmployeeId option:eq(1)').attr('selected', 'selected');
                            $('#EmployeeId').trigger('chosen:updated');
                        }
                    });
                }
            });
        });

        $('#Date').change();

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

       

        $("#DateNow").text(dateMiti.getMiti(new Date()));
        $('.form-daily-attendance-search').getReportData({
            beforeSend: function () {
                var officeId = $("#OfficeId").val();
                let nDateValue = $('#Date').val();
                if (nDateValue === '' || officeId === '') {
                    $.alert({
                        type: 'red',
                        icon: 'fas fa-exclamation',
                        title: '',
                        content: nDateValue === '' ? `<h4>${localizer("Please select the date!")}</h4>` : `<h4>${localizer("Please select the office!")}</h4>`
                    });
                    return false;
                }
                showLoader();
                return true;
            },
            url: rootPath + 'hrm/report/getdailyattendancereport',            
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    let basicDetail = response[0].BasicDetail[0];
                    $("#logo").attr('src', getFinalfilePath(basicDetail.Logo));
                    $("#reportTitle").text(basicDetail.ReportTitle);
                    $("#reportSub1").text(basicDetail.ReportSub1);
                    $("#reportSub2").text(basicDetail.ReportSub2);
                    $("#reportSub3").text(basicDetail.ReportSub3);
                    $("#reportAdd").text(basicDetail.ReportAdd);
                    $("#datetime,#Selecteddate").text(dateMiti.getMiti(basicDetail.Dates));
                    $("#office").text(basicDetail.Name);
                    $("#department").text(basicDetail.Department);
                    $("#service").text(basicDetail.ServiceType);
                    $("#level").text(basicDetail.Level);
                    $("#designation").text(basicDetail.Designation);
                    $("#employee").text(basicDetail.Employee);
                    $("#rptRecommender").text(basicDetail.RptRecommender);
                    $("#rptRecommenderPost").text(basicDetail.RptRecommenderPost);
                    $("#rptApprover").text(basicDetail.RptApprover);
                    $("#rptApproverPost").text(basicDetail.RptApproverPost);

                    let attSummaryHtml = ``;
                    let attSummaryData = response[0].EmployeeAttendanceDetail;                    
                    if (attSummaryData === null) {
                        attSummaryHtml +=
                            `<tr>
                                <td colspan="11" center>${localizer('Record Not Found')}</td>
                            </tr>`;
                    }
                    else {
                        for (let asd = 0; attSummaryData[asd]; asd++) {
                            let txtCheckInRemarks = '';
                            let txtCheckOutRemarks = '';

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
                                case '13':
                                    color = '#CFCB06';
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
                                    <td>${(asd + 1)}</td>
                                    <td>${attSummaryData[asd].Level}</td>
                                    <td>${attSummaryData[asd].Designation}</td>
                                    <td>${attSummaryData[asd].Employee} [${attSummaryData[asd].EmployeeNo}]</td>
                                    <td>${attSummaryData[asd].ShiftTime}</td>
                                    <td>${attSummaryData[asd].CheckIn == null ? '' : attSummaryData[asd].CheckIn}</td>
                                    <td>${attSummaryData[asd].CheckOut == null ? '' : attSummaryData[asd].CheckOut}</td>
                                    <td>${status !== '10' ? txtCheckInRemarks :''}<br/>
                                        <a href="javascript:;" style="float:right" class="tp-popover" data-inoutmode="1"><i class="fa fa-edit"></i></a>
                                        <span>${attSummaryData[asd].InRemarks}  </span>
                                    </td>
                                    <td>${status !== '10' ? txtCheckOutRemarks:''}<br/>
                                            <a href="javascript:;" style="float:right" class="tp-popover" data-inoutmode="2"><i class="fa fa-edit"></i></a>
                                                <span>${attSummaryData[asd].OutRemarks}</span>
                                        </span></td>
                                    <td>${workHR}</td>
                                    <td>${text}</td>
                                </tr>`;
                        }
                    }

                    $('[data-list="AttendanceDetail_List"]').html(attSummaryHtml);
                });
                
                hideLoader();               

                $('table #AttendanceDetail_List .tp-popover').popover({
                    placement: 'bottom',
                    title: 'कैफियत',
                    html: true,
                    content: function () {
                        var content = `
                                <div id="inoutcontent">
                                    <textarea name="comment" id="comment" class="form-control" style="min-height:150px;"></textarea>
                                    <button type="button" class="btn btn-primary btn-block btn-sm btn-save-comment">राख्नुहोस्</button>
                                </div>
                                        `;
                        return "<div>" + content + "</div>";
                    }
                }).on("shown.bs.popover", function (e) {
                    var $this = $(this);
                    var currentRow = $(this).closest("tr");
                    var inoutmode = $(this).attr("data-inoutmode");
                    $("#comment").focus();

                    $(".btn-save-comment").on("click", function () {
                        if (!$("#comment", ".popover.show:visible").val()) return;
                        var employeeIdNo = currentRow.find("td:eq(3)").text().split('[');
                        var employeeNo = parseInt((employeeIdNo[1].split("]"))[0]);
                        var date = $("#Date").val();
                        var comment = $("#comment", ".popover.show:visible").val();

                        $.ajax({
                            url: rootPath + 'hrm/report/saveattendanceremarks',
                            type: "POST",
                            data: { Date: date, EmployeeNo: employeeNo, Comment: comment, InOutMode: inoutmode },
                            success: function () {
                                $this.next().text(comment);
                                $this.click();
                                //$('.popover').hide();
                            }
                        });
                    });
                });

                $('body').unbind("click").on('click', function (e) {
                    e.stopPropagation();
                    //$('.popover').each(function () {
                    //    let popId = $(this).attr("id");
                    //    if (!$(e.target).parent().hasClass("tp-popover") || $(e.target).parent().attr("aria-describedby") != popId) {
                    //        let $popTarget = $(".tp-popover[aria-describedby='" + popId + "']");
                    //        $popTarget.click();
                    //    }
                    //});

                    if ($(e.target).parent().hasClass("tp-popover") || $(e.target).closest('.popover').length > 0) {
                        if ($(e.target).parent().attr("aria-describedby")) {
                            $('.popover').not("#" + $(e.target).parent().attr("aria-describedby")).click();
                            $('.popover').not("#" + $(e.target).parent().attr("aria-describedby")).remove();
                        }
                        return;
                    };
                    $('.popover').remove();
                });
            }
        });
    }
}
$(document).ready(function () {
    dailyAttendance.init();
});