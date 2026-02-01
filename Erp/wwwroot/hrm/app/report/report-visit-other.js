var employeeVOther = {
    init: function () {
        $(document).on('click', '[data-nav="employee-visit-attendance"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="employee-visit-attendance"]');
            common.setTitle(localizer("Visit Report"));
            employeeVOther.layout();
            $('#btnExcel').exportDataToExcel();
            $('#btnPrint').bindPrintElementEvent();
            
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
                    <div class="col-md-12">
                        <div class="card-body">
                            <form class="form-visit-search">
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
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Visit Report")}" class="btn-sm btn btn-default" id="btnExcel"><i class="fa fa-file-export"></i> ${localizer("Export in excel")}</button>
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Visit Report")}" class="btn-sm btn btn-default" id="btnPrint"><i class="fa fa-print"></i> ${localizer("Print")}</button>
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
                                    <table class="table table-bordered table-condensed" style="border:0">
                                        <thead>
                                            <tr class="no-borders bg-white">
                                                <td colspan="9" class="no-borders bg-white text-center">
                                                    <img src="/common/images/no-image.png" Id ="logo" style="width:60px;height:60px;/>
                                                    <h4 id="reportTitle"></h4>
                                                    <h4 id="reportSub1"></h4>
                                                    <h5 id="reportSub2"></h5>
                                                    <h5 id="reportSub3"></h5>
                                                    <h5 id="reportAdd"></h5>
                                                    <h5>${localizer("Visit Report")}</h5>
                                                    <h5><span id="fromdate"></span> ${localizer("Date From")} <span id="todate"></span>${localizer("Date To")}</h5>
                                                </td>
                                            </tr>
                                    </table>
                                    <br />
                                    <div class="row" Id="visitDetail"></div>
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
                                                    <img src="/common/images/no-image.png" Id ="logo" style="width:60px;height:60px;/>
                                                    <h4 id="reportTitle"></h4>
                                                    <h4 id="reportSub1"></h4>
                                                    <h5 id="reportSub2"></h5>
                                                    <h5 id="reportSub3"></h5>
                                                    <h5 id="reportAdd"></h5>
                                                    <h5>${localizer("Visit Report")}</h5>
                                                    <h5><span id="fromdate"></span> ${localizer("Date From")} <span id="todate"></span>${localizer("Date To")}</h5>
                                                </td>
                                            </tr>
                                    </table>
                                    <br />
                                    <div class="row" Id="visitDetail"></div>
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

        let visitDetail =
            `<div class="col-md-12">
            <div class="row">
                <div class="col-md-12">
                    <h4>${localizer("Visit")}</h4>
                </div>
            </div>
            <div class="table-responsive">
                <table class="table table-sm table-hover table-striped table-bordered">
                    <thead class="text-black theadlist" data-list="VisitType_Header">
                        <tr>
                            <th>${localizer("S.N.")}</th>
                            <th>${localizer("Designation")}</th>
                            <th>${localizer("Employee Name")}</th>
                            <th>${localizer("Visit Type")}</th>
                            <th>${localizer("Total")}</th>
                        </tr>
                    </thead>
                    <tbody data-list="VisitType_List">
                        <tr>
                            <td colspan="5" center>${localizer("Record Not Found")}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>`;
        $('#visitDetail').append(visitDetail);
        common.validateForm('.form-visit-search');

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
                    office.get(function (response) {
                        $("#OfficeId").loadList({
                            source: response.OfficeDetail,
                        });
                        if (response.OfficeDetail !== null && response.OfficeDetail.length === 1) {
                            $("#OfficeId option:eq(1)").attr("selected", "selected");
                            $('#OfficeId').trigger('chosen:updated');
                            $('#OfficeId').trigger('change');
                        }
                    }, nDateFromValue, nDateToValue, null, null);
                }
            }

            if (!(nDateFromValue) || !(nDateToValue) || !(officeId)) {
                $('#EmployeeId').empty();
                $('#EmployeeId').append($('<option>', { value: '', text: localizer('-- Select office first --') }, '</option>'))
                $('#EmployeeId').trigger('chosen:updated');
                return false;
            }

            $.ajax({
                url: rootPath + "hrm/employee/LoadAllEmployeeDropdown",
                data: { nFromDate: nDateFromValue, nToDate: nDateToValue, officeId: officeId, departmentId: departmentId, serviceTypeId: serviceTypeId, levelId: levelId, designationId: designationId },
                success: function (response) {
                    common.parseResponse(response, function (response) {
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

        $('#ToMiti').change();
        department.get(function (response) {
            $("#DepartmentId").loadList({
                source: response,
                optionalLabel: localizer('-- All --')
            });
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

        //office.get(function (response) {
        //    $("#OfficeId").loadList({
        //        source: response.OfficeDetail,
        //    });
        //    if (response.OfficeDetail.length === 1) {
        //        $("#OfficeId option:eq(1)").attr("selected", "selected");
        //        $('#OfficeId').trigger('chosen:updated');
        //        $('#OfficeId').trigger('change');
        //    }
        //});

        $('.form-visit-search').getReportData({
            url: rootPath + 'hrm/report/getvisitotherreport',
            method: 'post',
            beforeSend: function () {
                let nDateFromValue = $('#FromMiti').val();
                let nDateToValue = $('#ToMiti').val();
                let officeId = $('#OfficeId').val();
                if (nDateFromValue === '' || nDateToValue === '' || officeId === '') {
                    $.alert({
                        type: 'red',
                        icon: 'fas fa-exclamation',
                        title: '',
                        content: nDateFromValue === '' ? `<h4>${localizer("Please select the datefrom!")}</h4>` : nDateToValue === '' ?`<h4>${localizer("Please select the dateto!")}</h4>` :`<h4>${localizer("Please select the office!")}</h4>` 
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
                    $("#fromdate").text(dateMiti.getMiti(empBasicDetail.FromDate));
                    $("#todate").text(dateMiti.getMiti(empBasicDetail.ToDate));
                    $("#rptRecommender").text(empBasicDetail.RptRecommender);
                    $("#rptRecommenderPost").text(empBasicDetail.RptRecommenderPost);
                    $("#rptApprover").text(empBasicDetail.RptApprover);
                    $("#rptApproverPost").text(empBasicDetail.RptApproverPost);

                    let visitHtml = ``;
                    let emplVisitData = response[0].EmployeeVisitDetail;
                    if (emplVisitData === null) {
                        visitHtml +=
                            `<tr>
                                <td colspan="5" center>${localizer('Record Not Found')}</td>
                            <tr>`;
                    }
                    else {
                        for (let vd = 0; emplVisitData[vd]; vd++) {
                            let rSpan = emplVisitData[vd].VisitDetail != null ?(emplVisitData[vd].VisitDetail.length + 1): 2;
                            visitHtml +=
                                `<tr>
                                    <td rowspan="${rSpan}">${(vd + 1)}</td>
                                    <td rowspan="${rSpan}">${emplVisitData[vd].Designation}</td>
                                    <td rowspan="${rSpan}">${emplVisitData[vd].Employee} [${emplVisitData[vd].EmployeeNo}]</td>
                                </tr>`;
                            let visittypeData = emplVisitData[vd].VisitDetail != null ? emplVisitData[vd].VisitDetail : [];
                            if (visittypeData[0]) {
                                for (let vdd = 0; visittypeData[vdd]; vdd++) {
                                    visitHtml +=
                                        `<tr>
                                            <td>${visittypeData[vdd].VisitType}</td>
                                            <td>${visittypeData[vdd].VisitTaken}</td>
                                        </tr>`;
                                }
                            }
                            else {
                                visitHtml +=
                                    `<tr><td colspan="2" center>${localizer('Record Not Found')}</td></tr>`;
                            }
                        }
                    }
                    $('[data-list="VisitType_List"]').html(visitHtml);

                });
                hideLoader();
            }
        });

    }
}
$(document).ready(function () {
    employeeVOther.init();
});