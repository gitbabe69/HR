var employeePisReport = {
    init: function () {
        $(document).on('click', '[data-nav="employeePisReport"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="employeePisReport"]');
            common.setTitle(localizer('Employee Personal Information Report'));
            employeePisReport.layout();
            $('#btnExcel').exportDataToExcel();
            $('#btnPrint').bindPrintElementEvent(true);
            
        });
    },

    layout: function () {
        let headerHtml =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <form class="form-employeePisReport">
                            <div class="row">
                                <div class="form-group col-md-3">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}*" id="OfficeId"></select>
                                </div>
                                <div class="form-group col-md-3">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Employee")}*" id="EmployeeId">
                                        <option value="">${localizer("-- Select office first --")}</option>
                                    </select>
                                </div>
                                <div class="form-group col-md-4" style="margin-top:22px">
                                    <button type="submit" id="submit" class="btn-sm btn btn-primary btn-ticket-report"><i class="fa fa-search"></i></button>
                                    <button type="button" data-print-element="#divprint" data-report-title="${localizer("Employee PIS Report")}" class="btn-sm  btn btn-default" id="btnExcel"><i class="fa fa-file-export"></i> ${localizer("Export in excel")}</button>
                                    <button type="button" data-print-element="#divprint" data-report-title="${localizer("Employee PIS Report")}" class="btn-sm  btn btn-default" id="btnPrint"><i class="fa fa-print"></i> ${localizer("Print")}</button>
                                </div>
                            </div>
                        </form>
                        <div class="formAppend"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(headerHtml);
        let bodyHtml =
            `<div class="row">
                <div class="col-md-12">
                    <div class="wrapper wrapper-content animated fadeInDown no-margins no-padding padding-top-md">
                        <div id="divprint" class="ibox-content p-xl no-padding">
                            <div class="dataTable form-inline no-margins table-responsive">
                                <div class="table-responsive">
                                    <div Id="HeaderSection"></div>
                                    <div Id="FirstSection"></div>
                                    <div Id="SecondSection"></div>
                                    <div Id="ThirdSection"></div>
                                    <div Id="FourthSection"></div>
                                    <div Id="FooterSection"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>`;
        $('.formAppend').append(bodyHtml);

        common.validateForm('.form-employeePisReport');
        $(".chosen-select").chosen({ width: "100%" });

        $('#OfficeId').on('change', function () {
            let officeId = $('#OfficeId').val();
            if (officeId === '') {
                $.alert({
                    type: 'red',
                    icon: 'fas fa-exclamation',
                    title: '',
                    content: `<h4>${localizer("Please select the office!")}</h4>`
                });
                $('#EmployeeId').empty();
                $('#EmployeeId').append($('<option>', { value: '', text: localizer('-- Select office first --') }, '</option>'))
                $('#EmployeeId').trigger('chosen:updated');
                return false;
            }
            $.ajax({
                url: rootPath + "hrm/employee/getemployeedropdownaccoffice",
                //data: { nYearValue: $('#Year').val(), nMonthValue: $('#Month').val(), officeId: $('#OfficeId').val() },
                data: { officeId: $('#OfficeId').val() },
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

        office.get(function (response) {
            $('#OfficeId').loadList({
                source: response.OfficeDetail,
            });
            if (response.OfficeDetail.length === 1) {
                $('#OfficeId option:eq(1)').attr('selected', 'selected');
                $('#OfficeId').trigger('chosen:updated');
                $('#OfficeId').trigger('change');
            }
        });


        $('.form-employeePisReport').getReportData({
            url: rootPath + 'hrm/report/getemployeepisreport',
            beforeSend: function () {
                var officeId = $("#OfficeId").val();
                var employeeid = $("#EmployeeId").val();
                if (officeId === "" || employeeid === "") {
                    $.alert({
                        type: 'red',
                        icon: 'fas fa-exclamation',
                        title: '',
                        content: officeId === "" ? '<h4>Please select the office!</h4>' : '<h4>Please select the employee!</h4>'
                    });
                    return false;
                }
                showLoader();
                return true;
            },
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    let report = response[0];
                    let reMitiSplit = (report.employeeInfo[0].EstimatedRetireDate).split("-");
                    let splitYear = parseInt(reMitiSplit[0]) + parseInt(report.employeeInfo[0].EstimatedRetireAge);
                    let estiReMiti = splitYear + '-' + reMitiSplit[1].trim() + '-' + reMitiSplit[2].trim();
                    let headHtml = ``;
                    headHtml += `<table class="table table-bordered table-condensed tablepadding" style="border:1px solid #CCC; border-collapse:collapse;" >`;
                    headHtml += `<thead>`;
                    headHtml += `<tr>`;
                    headHtml += `<td style="border-right: solid 1px #FFF;">`;
                    headHtml += `<img company-logo src="${report.employeeInfo[0].Logo}" width="100px" height="100px" />`;
                    headHtml += `</td>`;
                    headHtml += `<td class="text-center" style="border-right: solid 1px #FFF;">`;
                    headHtml += `<h5>${localizer("PIS Report")}</h5>`;
                    headHtml += `<h4>${report.employeeInfo[0].ReportTitle}</h4>`;
                    if (report.employeeInfo[0].ReportSub1)
                        headHtml += `<h4>${report.employeeInfo[0].ReportSub1}</h4>`;
                    if (report.employeeInfo[0].ReportSub2)
                        headHtml += `<h4>${report.employeeInfo[0].ReportSub2}</h4>`;
                    if (report.employeeInfo[0].ReportSub3)
                        headHtml += `<h4>${report.employeeInfo[0].ReportSub3}</h4>`;
                    headHtml += `</td>`;
                    headHtml += `<td style="text-align:right">
                                    <h6 class="pull-left">फोन: </h6>
                                    <h6 class="pull-right">फ्याक्स न.:</h6>
                                    <h6 class="pull-right">श्रोत: पि.आई.एस.</h6>
                                    <h6 class="pull-right">प्रिन्ट मिति: ${dateMiti.mitiFor()}</h6>                                 
                                </td>`;
                    headHtml += `</tr>`;
                    headHtml += `</thead>`;
                    headHtml += `</table>`;
                    $('#HeaderSection').html(headHtml);
                    let firstHtml = ``;
                    firstHtml += ``;
                    firstHtml += `<table class="table table-bordered table-condensed tablepadding" style="border:1px solid #CCC; border-collapse:collapse;" >`;
                    firstHtml += `<tbody>`;
                    firstHtml += `<tr>`;
                    firstHtml += `<td colspan="2">`;
                    firstHtml += `<table class="table inner-table table-text-center" style="border:1px solid #FFF;">
                                    <tr><td>संकेत नं: ${report.employeeInfo[0].PISNo}</td><td>पुरा नाम: ${report.employeeInfo[0].Name}</td><td>अनुमानित अवकाशको मिति : ${estiReMiti}</td><td>नागरिकता नं. : ${report.employeeInfo[0].CitizenshipNo}</td>
                                        <td rowspan="3" style="width:90px;" align="right">
                                            <div class="card card-profile-1">
                                                <div class="card-body no-margins no-padding">
                                                    <div class="avatar box-shadow-2" style="width:100px;height:100px;">
                                                        <img data-avatar src=${report.employeeInfo[0].Photo} alt="" style="height:100%;width:100%;">
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                    <tr>
                                    <tr><td>जन्म मिति: ${report.employeeInfo[0].DateOfBirth}</td><td>लिङ्ग: ${localizer(report.employeeInfo[0].Sex)}</td ><td>उमेर: ${report.employeeInfo[0].Age}</td><td>अवकाशको आधार: ${report.employeeInfo[0].RetireBased}</td><tr>
                                </table>`;
                    firstHtml += `</td>`;
                    firstHtml += `</tr>`;

                    firstHtml += `<tr>`;
                    firstHtml += `<td align="left">`;
                    firstHtml += `<table class="table table-condensed inner-table table-text-center">
                                    <tr><td colspan="2" style="padding-left: 5px"><b>ठेगाना बारे विवरण</b></td></tr>
                                    <tr>
                                        <td>प्रदेश: ${report.employeeInfo[0].Province}</td>
                                        <td>जिल्ला: ${report.employeeInfo[0].District}</td>
                                    </tr>
                                    <tr>
                                        <td>स्थानिय तह: ${report.employeeInfo[0].Localbody}</td>
                                        <td>ठेगाना: ${report.employeeInfo[0].Address}</td>
                                    </tr>
                                </table>`;
                    firstHtml += `</td>`;
                    firstHtml += `<td align="right">`;
                    firstHtml += `<table class="table table-condensed inner-table table-text-center">
                                    <tr><td colspan="2" style="padding-left:5px"><b>पारिवारिक विवरण</b></td></tr>`;
                    let familyInfo = report.employeeFamilyInfo || [];
                    let familyCount = familyInfo.length;
                    let trLen = familyCount === 1 ? 1 : 2;
                    let count = 0;
                    if (familyCount > 0) {
                        for (let tr = 0; tr < trLen; tr++) {
                            firstHtml += `<tr>`
                            for (let td = 0; td < parseInt((familyCount + 1) / 2); td++) {
                                if (count < familyCount) {
                                    firstHtml += `<td>${familyInfo[count].Relation}को नाम: ${familyInfo[count].Name} </td>`;
                                    count++;
                                }
                            }
                            firstHtml += '</tr>'

                        }
                    } else {
                        firstHtml += `<tr><td class="text-center">${localizer("No data found")}!</td></tr>`;
                    }
                    firstHtml += `</table>
                                    </td>`;
                    firstHtml += `</tr>`;

                    let enrollOffice = Enumerable.from(report.employeeOfficeInfo).orderBy(x => x.DecisionDate).firstOrDefault();
                    firstHtml += `<tr>`;
                    firstHtml += `<td>`;
                    firstHtml += `<table class="table table-condensed inner-table table-text-center">
                                    <tr><td colspan="3" style="padding-left:5px"><b>शुरू नियुक्तिको विवरण</b></td></tr>
                                    <tr>
                                        <td colspan="2">${enrollOffice.Office}</td>                                          
                                    <tr>
                                    </tr>
                                        <td>निर्णय मितिः ${dateMiti.getMiti(enrollOffice.DecisionDate)}</td>
                                        <td>कार्यालयामा हाजिरी मितिः ${dateMiti.getMiti(enrollOffice.ServiceDate)}</td>
                                    </tr>
                                </table>`;
                    firstHtml += `</td>`;
                    firstHtml += `<td>`;
                    firstHtml += `<table class="table table-condensed inner-table table-text-center">
                                    <tr><td>&nbsp;</td><tr>
                                    <tr>
                                        <td>सेवा / समुह / उप समूह: ${enrollOffice.Department}</td>                                            
                                    </tr>
                                    <tr>
                                        <td>पद / श्रेणी / तह: ${enrollOffice.Designation} / ${enrollOffice.Level}</td>
                                    </tr>
                                </table>`;
                    firstHtml += `</td>`;
                    firstHtml += `</tr>`;

                    let currOffice = Enumerable.from(report.employeeOfficeInfo).orderBy(x => x.DecisionDate).max();
                    firstHtml += `<tr>`;
                    firstHtml += `<td>`;
                    firstHtml += `<table class="table table-condensed inner-table table-text-center">
                                    <tr><td colspan="3" style="padding-left:5px"><b>हाल कार्यरत कार्यालय</b></td></tr>
                                    <tr>
                                        <td colspan="2">${currOffice.Office}</td>                                          
                                    <tr>
                                    </tr>
                                        <td>निर्णय मितिः ${dateMiti.getMiti(currOffice.DecisionDate)}</td>
                                        <td>कार्यालयामा हाजिरी मितिः ${dateMiti.getMiti(currOffice.ServiceDate)}</td>
                                    </tr>
                                </table>`;
                    firstHtml += `</td>`;
                    firstHtml += `<td>`;
                    firstHtml += `<table class="table table-condensed inner-table table-text-center">
                                    <tr><td>&nbsp;</td><tr>
                                    <tr>
                                        <td>सेवा / समुह / उप समूह: ${currOffice.Department}</td>                                            
                                    </tr>
                                    <tr>
                                        <td>पद / श्रेणी / तह: ${currOffice.Designation} / ${currOffice.Level}</td>
                                    </tr>
                                </table>`;
                    firstHtml += `</td>`;
                    firstHtml += `</tr>`;

                    firstHtml += `<tr>`;
                    firstHtml += `<td>`;
                    firstHtml += '<table class="table table-condensed inner-table table-text-center"><tr><td colspan="3" style="padding-left:5px"><b>कर्मचारी समायोजन विवरण</b></td></tr><tr><td colspan="2">&nbsp;</td><tr></tr><td>समायोजन निर्णय मितिः</td><td>&nbsp;</td></tr></table>';
                    firstHtml += `</td>`;
                    firstHtml += `<td>`;
                    firstHtml += '<table class="table table-condensed inner-table table-text-center"><tr><td>&nbsp;</td><tr><tr><td>सेवा / समुह / उप समूह:</td></tr><tr><td>समायोजन भएको पद / श्रेणी / तहः</td></tr></table>';
                    firstHtml += `</td>`;
                    firstHtml += `</tr>`;

                    firstHtml += `</tbody>`;
                    firstHtml += `</table>`;
                    $('#FirstSection').html(firstHtml);

                    let secondHtml = ``;
                    secondHtml += `<table class="table table-bordered table-condensed">
                            <tr><td colspan="6"><b>सेवा अबिध</b></td></tr>`;

                    let serviceInfo = Enumerable.from(report.employeeServiceInfo).toArray();
                    let serviceInfoCount = serviceInfo.length;
                    let tYSum = 0;
                    let tMSum = 0;
                    let tDSum = 0;
                    secondHtml += `<tr style="background-color:#eee"><td>श्रेणी / तह</td><td>बाट</td><td>सम्म</td><td>बर्ष</td><td>महिना</td><td>दिन</td></tr>`;
                    for (let s = 0; s < serviceInfoCount; s++) {
                        secondHtml += `<tr>`;
                        secondHtml += `<td>${serviceInfo[s].Title}</td>`;
                        secondHtml += `<td>${dateMiti.getMiti(serviceInfo[s].StartDate)}</td >`;
                        secondHtml += `<td>${dateMiti.getMiti(serviceInfo[s].EndDate)}</td>`;
                        secondHtml += `<td>${serviceInfo[s].TotalYear}</td>`;
                        secondHtml += `<td>${serviceInfo[s].TotalMonth}</td>`;
                        secondHtml += `<td>${serviceInfo[s].TotalDay}</td>`;
                        tYSum += serviceInfo[s].TotalYear;
                        tMSum += serviceInfo[s].TotalMonth;
                        tDSum += serviceInfo[s].TotalDay;
                    }
                    secondHtml += `<tr><td>गयल कट्टी</td><td></td><td></td><td>0</td><td>0</td><td>0</td></tr>`;
                    secondHtml += `<tr><td>असाधारण विदा</td><td></td><td></td><td>0</td><td>0</td><td>0</td></tr>`;
                    secondHtml += `<tr>`;
                    secondHtml += `<td colspan="3">जम्मा</td>`;
                    secondHtml += `<td>${tYSum}</td>`;
                    secondHtml += `<td>${tMSum}</td>`;
                    secondHtml += `<td>${tDSum}</td>`;
                    secondHtml += `</tr>`;
                    secondHtml += `</table>`;
                    $('#SecondSection').html(secondHtml);

                    let thirdHtml = ``;
                    let officeInfo = Enumerable.from(report.employeeOfficeInfo).toArray();
                    let officeInfoCount = officeInfo.length;
                    let oSNo = 1;
                    thirdHtml += `<table class="table table-bordered table-condensed"><tr><td colspan="6"><b>नोकरी विवरण</b></td></tr>`;
                    thirdHtml += '<tr style="background-color:#eee"><td>क्र.सं.</td><td>विवरण</td><td>कार्यालय</td><td>सेवा / समुह / उप समूह</td><td>पद / श्रेणी / तह</td><td>निर्णय मिति</td></tr>';
                    for (let r = 0; r < officeInfoCount; r++) {
                        thirdHtml += `<tr>`;
                        thirdHtml += `<td>${oSNo}</td>`;
                        if (officeInfo[r].EventId == 3) {
                            thirdHtml += `<td>${localizer(officeInfo[r].Tranfer)} ${localizer('Transfer')}</td >`;
                        }
                        else {
                            thirdHtml += `<td>${localizer(officeInfo[r].Event)}</td >`;
                        }
                        thirdHtml += `<td>${officeInfo[r].Office}</td>`;
                        thirdHtml += `<td>${officeInfo[r].Department}</td>`;
                        thirdHtml += `<td>${officeInfo[r].Designation}/${officeInfo[r].Level}</td>`;
                        thirdHtml += `<td>${dateMiti.getMiti(officeInfo[r].DecisionDate)}</td>`;
                        thirdHtml += `</tr>`;
                        oSNo++;
                    }
                    thirdHtml += `</table>`;
                    $('#ThirdSection').html(thirdHtml);

                    let fourthHtml = ``;
                    let educationInfo = Enumerable.from(report.employeeEducationInfo).toArray();
                    let educationInfoCount = educationInfo.length;
                    let eSNo = 1;
                    fourthHtml += `<table class="table table-bordered table-condensed"><tr><td colspan="7"><b>शैक्षिक योग्यताको विवरण</b></td></tr>`;
                    fourthHtml += '<tr style="background-color:#eee"><td>क्र.सं.</td><td>तह</td><td>संकाय</td><td>अध्ययन संस्था</td><td>देश</td><td>उतिर्ण गरेको साल</td><td>श्रेणी</td></tr>';
                    for (let r = 0; r < educationInfoCount; r++) {
                        fourthHtml += `<tr>`;
                        fourthHtml += `<td>${eSNo}</td>`;
                        fourthHtml += `<td>${educationInfo[r].Qualification}</td>`;
                        fourthHtml += `<td>${educationInfo[r].Facalty}</td>`;
                        fourthHtml += `<td>${educationInfo[r].Institution}</td>`;
                        fourthHtml += `<td>${educationInfo[r].Country}</td>`;
                        fourthHtml += `<td>${educationInfo[r].CompletionYear}</td>`;
                        fourthHtml += `<td>${educationInfo[r].Division}</td>`;
                        fourthHtml += `</tr>`;
                        eSNo++;
                    }
                    fourthHtml += `</table>`;
                    $('#FourthSection').html(fourthHtml);

                    //let footHtml = `<p>Disclaimer Notice: यो विवरण निजामती किताबखानामा प्राप्त कागजातका आधारमा अधावधिक गरिएको हो | अन्य कगाजातबाट पछि अन्यथा प्रमाणित भएमा सोही अनुसार हुने छ |</p>
                    //                <p>Print By: &nbsp;&nbsp;&nbsp;&nbsp; Printed From: </p>`;
                    let footHtml = `<p>Print By: <br/> Printed From: </p>`;
                    $('#FooterSection').html(footHtml);
                    hideLoader();
                })
            }
        });
    }

};
$(document).ready(function () {
    employeePisReport.init();
});