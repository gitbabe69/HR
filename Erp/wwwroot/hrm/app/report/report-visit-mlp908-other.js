var employeeVMLPOther = {
    init: function () {
        $(document).on('click', '[data-nav="employee-visitmlp-attendance"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="employee-visitmlp-attendance"]');
            common.setTitle("भ्रमण अभिलेख म.ले.प. फा.नं. ९०८");
            employeeVMLPOther.layout();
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
        html += `                                      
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
                                                <td colspan="12" class="no-borders bg-white text-center">
                                                    <h5 class="pull-right" style="text-align:right"> म.ले.प.फारम नं:९०८</h5>
                                                    <img src="/common/images/no-image.png" Id ="logo" style="width:60px;height:60px;"/>
                                                    <h4>सङ्घ/ प्रदेश / स्थानीय तह </h4>
                                                    <h4 id="reportTitle"></h4>
                                                    <h5>कार्यालय कोड नं.: <span id="officeCode"></span></h5>
                                                    <h5>भ्रमणमा खटिने पदाधिकारी वा कर्मचारीको भ्रमण अभिलेख खाता</h5>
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
                                                <td>आर्थिक प्रशासन शाखा प्रमुखको सहीः</td>
                                                <td>कार्यालय प्रमुखको सहीः</td>
                                            </tr>
                                            <tr>
                                                <td>नाम, थरः</td>
                                                <td>नाम, थरः</td>
                                            </tr>
                                            <tr>
                                                <td>मितिः</td>
                                                <td>मितिः</td>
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
        let visitDetail =
            `<div class="col-md-12">
                <div class="table-responsive">
                    <table class="table table-sm table-hover table-striped table-bordered">
                        <thead class="text-black theadlist" data-list="VisitType_Header">
                            <tr>
                                <th rowspan="2">भ्रमण आदेश नम्बर</th>
                                <th colspan="2" Center>भ्रमण गर्ने कर्मचारीको</th>
                                <th colspan="1" Center>भ्रमणमा खटिएको</th>
                                <th rowspan="2">खर्च लेखिने बजेट उपशीर्षक नम्बर</th>
                                <th colspan="2" Center>भ्रमणमा खटिएको मिति</th>
                                <th colspan="2">म्याद थप</th>
                                <th rowspan="2">जम्मा दिन</th>
                                <th rowspan="2">भ्रमण प्रतिवेदनको सङ्क्षिप्त व्यहोरा</th>
                                <th rowspan="2">कैफियत</th>
                            </tr>
                            <tr>
                                <th Center>नाम</th>
                                <th Center>पद</th>
                                <th Center>स्थान</th>
                                <th Center>देखि</th>
                                <th Center>सम्म</th>
                                <th Center>देखि</th>
                                <th Center>सम्म</th>
                            </tr>
                        </thead>
                        <tbody data-list="VisitType_List">
                            <tr>
                                <td colspan="12" center>${localizer("Record Not Found")}</td>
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
        $('.form-visit-search').getReportData({
            url: rootPath + 'hrm/report/getvisitmlpotherreport',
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
                        content: nDateFromValue === '' ? `<h4>${localizer("Please select the datefrom!")}</h4>` : nDateToValue === '' ? `<h4>${localizer("Please select the dateto!")}</h4>` : `<h4>${localizer("Please select the office!")}</h4>`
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
                    //console.log(empBasicDetail);
                    $("#logo").attr('src', getFinalfilePath(empBasicDetail.Logo));
                    $("#reportTitle").text(empBasicDetail.ReportTitle);
                    $("#officeCode").text(empBasicDetail.ReportCode);
                    $("#fromdate").text(dateMiti.getMiti(empBasicDetail.FromDate));
                    $("#todate").text(dateMiti.getMiti(empBasicDetail.ToDate));
                    let visitHtml = ``;
                    let emplVisitData = response[0].EmployeeVisitDetail;
                    if (emplVisitData === null) {
                        visitHtml +=
                            `<tr>
                                <td colspan="12" center>${localizer('Record Not Found')}</td>
                            <tr>`;
                    }
                    else {
                        for (let vd = 0; emplVisitData[vd]; vd++) {
                            visitHtml +=
                                `<tr>
                                    <td style="width:110px;" wrap>${emplVisitData[vd].DisplayDocNo}</td>
                                    <td>${emplVisitData[vd].Employee} <br> [${emplVisitData[vd].EmployeeNo}]</td>
                                    <td>${emplVisitData[vd].Designation}</td>
                                    <td style="width:180px;" wrap>${emplVisitData[vd].VisitPlace == null ? '' : emplVisitData[vd].VisitPlace}</td>
                                    <td></td>
                                    <td>${dateMiti.getMiti(emplVisitData[vd].DateFrom)}</td>
                                    <td>${dateMiti.getMiti(emplVisitData[vd].DateTo)}</td>
                                    <td></td>
                                    <td></td>
                                    <td>${emplVisitData[vd].TotalDays}</td>
                                    <td wrap>${emplVisitData[vd].Remarks}</td>
                                    <td></td>
                                </tr>`;
                        }
                    }
                    $('[data-list="VisitType_List"]').html(visitHtml);
                });
                hideLoader();
            }
        })
    }
}
$(document).ready(function () {
    employeeVMLPOther.init();
});