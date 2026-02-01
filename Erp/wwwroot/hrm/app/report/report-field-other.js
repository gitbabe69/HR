var fieldOtherReport = {
    grid: null,
    init: function () {
        $(document).on('click', '[data-nav="employee-field-attendance"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="employee-field-attendance"]');
            common.setTitle(localizer('Field Report'));
            fieldOtherReport.layout();
            $('#btnExcel').exportDataToExcel();
            $('#btnPrint').bindPrintElementEvent();
            
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
                    <div class="col-md-12">
                        <div class="card-body">
                            <form class="form-field-search">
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
                                        <button type="submit" id="submit" class="btn-sm btn btn-primary"><i class="fa fa-search"></i></button>`;
        if (permission.hasPermission('Administrator') || permission.hasPermission('OfficeAdministrator') || permission.hasPermission('DepartmentAdministrator')) {
            html += `
                                        <button type="button" class="btn-sm collapsed btn btn-default " data-toggle="collapse" data-target="#data-collapse" aria-expanded="false"><i class="fa fa-filter"></i> ${localizer("Additional search option")}</button>`;
        }
        html +=`
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Field Report")}" class="btn-sm btn btn-default" id="btnExcel"><i class="fa fa-file-export"></i> ${localizer("Export in excel")}</button>
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Field Report")}" class="btn-sm btn btn-default" id="btnPrint"><i class="fa fa-print"></i> ${localizer("Print")}</button>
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
        const tenantName = window.appConfig?.tenantName?.toLowerCase();

        if (tenantName === "nepalgunjmun") {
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
                                                <td colspan="9" style="text-align:center">
                                                    <img src="/common/images/no-image.png" Id ="logo" style="width:60px;height:60px;"/>
                                                    <h4 id="reportTitle"></h4>
                                                    <h4 id="reportSub1"></h4>
                                                    <h5 id="reportSub2"></h5>
                                                    <h5 id="reportSub3"></h5>
                                                    <h5 id="reportAdd"></h5>
                                                    <h5>${localizer("Field Report")}</h5>
                                                    <h5><span id="fromdate"></span> ${localizer("Date From")} <span id="todate"></span>${localizer("Date To")}</h5>
                                                </td>
                                            </tr>

                                            <tr>
                                                <td colspan="3">${localizer("Employee")} : <span id="employee"></span></td>
                                                <td colspan="3">${localizer("Level")} : <span id="level"></span></td>
                                                <td colspan="3">${localizer("Designation")} : <span id="designation"></span></td>
                                            </tr>
                                    </table>
                                   <div class="row">
                                        <div class="col-md-12">
                                            <div class="row">
                                                <div class="col-md-12">
                                                    <h4>${localizer("Field")}</h4>
                                                </div>
                                            </div>
                                            <div class="table-responsive">
                                                <table class="table table-sm table-hover table-striped table-bordered">
                                                    <thead class="text-black theadlist">
                                                        <tr>
                                                            <th>${localizer("S.N.")}</th>
                                                            <th>${localizer("Miti")}</th>
                                                            <th>${localizer("Time From")}</th>
                                                            <th>${localizer("Time To")}</th>
                                                            <th>${localizer("Total Hour Worked")}</th>
                                                            <th>${localizer("Remarks")}</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody data-list="FieldDetail_List">
                                                        <tr>
                                                            <td colspan="6" center>${localizer("Record Not Found")}</td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </div>
                                    <br /><br />
                                    <table id="dtDailyAttendance" class="table" >
                                        <thead>
                                            <tr>
                                                <th colspan="3">${localizer("Signature")} </th>
                                                <th colspan="3">${localizer("Signature")} </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td colspan="3">${localizer("Prepared/Printed by :")} ${rptfootNames.printName}</td>
                                                <td colspan="3">${localizer("Authenticator Name :")} <span id="rptApprover">${rptfootNames.authenticatorName}</span></td>
                                            </tr>
                                            <tr>
                                                <td colspan="3">${localizer("Designation")} : ${rptfootNames.printDesignation}</td>
                                                <td colspan="3">${localizer("Designation")} : <span id="rptApproverPost">${rptfootNames.authenticatorDesignation}</span></td>
                                            </tr>
                                            <tr>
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
        } else {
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
                                                <td colspan="9" style="text-align:center">
                                                    <img src="/common/images/no-image.png" Id ="logo" style="width:60px;height:60px;"/>
                                                    <h4 id="reportTitle"></h4>
                                                    <h4 id="reportSub1"></h4>
                                                    <h5 id="reportSub2"></h5>
                                                    <h5 id="reportSub3"></h5>
                                                    <h5 id="reportAdd"></h5>
                                                    <h5>${localizer("Field Report")}</h5>
                                                    <h5><span id="fromdate"></span> ${localizer("Date From")} <span id="todate"></span>${localizer("Date To")}</h5>
                                                </td>
                                            </tr>

                                            <tr>
                                                <td colspan="3">${localizer("Employee")} : <span id="employee"></span></td>
                                                <td colspan="3">${localizer("Level")} : <span id="level"></span></td>
                                                <td colspan="3">${localizer("Designation")} : <span id="designation"></span></td>
                                            </tr>
                                    </table>
                                   <div class="row">
                                        <div class="col-md-12">
                                            <div class="row">
                                                <div class="col-md-12">
                                                    <h4>${localizer("Field")}</h4>
                                                </div>
                                            </div>
                                            <div class="table-responsive">
                                                <table class="table table-sm table-hover table-striped table-bordered">
                                                    <thead class="text-black theadlist">
                                                        <tr>
                                                            <th>${localizer("S.N.")}</th>
                                                            <th>${localizer("Miti")}</th>
                                                            <th>${localizer("Time From")}</th>
                                                            <th>${localizer("Time To")}</th>
                                                            <th>${localizer("Total Hour Worked")}</th>
                                                            <th>${localizer("Remarks")}</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody data-list="FieldDetail_List">
                                                        <tr>
                                                            <td colspan="6" center>${localizer("Record Not Found")}</td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </div>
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
        }

        

        $('.formappend').append(bodyHtml);        

        common.validateForm('.form-field-search');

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

            if (changedId === 'Year' || changedId === 'Month') {
                office.get(function (response) {
                    $("#OfficeId").loadList({
                        source: response.OfficeDetail,
                    });
                    if (response.OfficeDetail !== null && response.OfficeDetail.length === 1) {
                        $("#OfficeId option:eq(1)").attr("selected", "selected");
                        $('#OfficeId').trigger('chosen:updated');
                        $('#OfficeId').trigger('change');
                    }
                }, null, null, nYearValue, nMonthValue);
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
                        })
                        if (response.length === 1) {
                            $('#EmployeeId option:eq(1)').attr('selected', 'selected');
                            $('#EmployeeId').trigger('chosen:updated');
                        }
                    });
                }
            })
        });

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

        //office.get(function (response) {
        //    $("#OfficeId").loadList({
        //        source: response.OfficeDetail
        //    });
        //    if (response.OfficeDetail.length === 1) {
        //        $("#OfficeId option:eq(1)").attr("selected", "selected");
        //        $('#OfficeId').trigger('chosen:updated');
        //        $('#OfficeId').trigger('change');
        //    }
        //});

        $('.form-field-search').getReportData({
            url: rootPath + 'hrm/report/getfieldotherreport',
            method: 'post',
            beforeSend: function () {
                var year = $("#Year").val();
                var officeId = $("#OfficeId").val();
                var month = $("#Month").val();
                var employeeId = $("#EmployeeId").val();
                if (officeId === "" || year === "" || month === "" || employeeId === "") {
                    $.alert({
                        type: 'red',
                        icon: 'fas fa-exclamation',
                        title: '',
                        content: `<h4>${localizer("Please select year, office, month and employee")}</h4>`
                    });
                    return false;
                }
                showLoader();
                return true;
            },
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    let empBasicDetail = response[0].BasicDetail[0];
                    //Header
                    $("#logo").attr('src', getFinalfilePath(empBasicDetail.Logo));
                    $("#reportTitle").text(empBasicDetail.ReportTitle);
                    $("#reportSub1").text(empBasicDetail.ReportSub1);
                    $("#reportSub2").text(empBasicDetail.ReportSub2);
                    $("#reportSub3").text(empBasicDetail.ReportSub3);
                    $("#reportAdd").text(empBasicDetail.ReportAdd);
                    $("#employee").text(empBasicDetail.EmployeeName);
                    $("#level").text(empBasicDetail.LevelName);
                    $("#designation").text(empBasicDetail.DesignationName);
                    $("#fromdate").text(dateMiti.getMiti(empBasicDetail.FromDate));
                    $("#todate").text(dateMiti.getMiti(empBasicDetail.ToDate));
                    $("#rptRecommender").text(empBasicDetail.RptRecommender);
                    $("#rptRecommenderPost").text(empBasicDetail.RptRecommenderPost);
                    $("#rptApprover").text(empBasicDetail.RptApprover);
                    $("#rptApproverPost").text(empBasicDetail.RptApproverPost);

                    let fieldHtml = ``;
                    let emplfieldData = response[0].EmployeeFieldDetail;
                    if (emplfieldData === null) {
                        fieldHtml +=
                            `<tr>
                                <td colspan="6" center>${localizer('Record Not Found')}</td>
                            <tr>`;
                    }
                    else {
                        for (let i = 0; emplfieldData[i]; i++)  {
                            fieldHtml +=
                                `<tr>
                                    <td>${(i + 1)}</td>
                                    <td>${dateMiti.getMiti(emplfieldData[i].FieldDate)}</td >
                                    <td>${emplfieldData[i].TimeFrom}</td>
                                    <td>${emplfieldData[i].TimeTo}</td>
                                    <td>${calculateWorkTime(emplfieldData[i].WorkedHour)}</td>
                                    <td>${emplfieldData[i].Remarks}</td>
                                </tr>`;                           
                        }
                        //<td>${emplfieldData[i].TotalFieldHour}</td>                        
                    }
                    $('[data-list="FieldDetail_List"]').html(fieldHtml);
                });
                hideLoader();
            }
        });
    }
};
$(document).ready(function () {
    fieldOtherReport.init();
});
