var leaveLetter = {
    data: null,
    officeDetail: null,
    employee2: null,
    nepaliSambat: '',
    customData:{},
    absentdays:[],
    init: function () {
        $(document).on('click', '[data-nav="leave-adjustment-letter"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="leave-adjustment-letter"]');
            common.setTitle(localizer("Leave Adjustment Letter"));
            $.post('hrm/setup/GetOffice?id=1', res => {
                const data = JSON.parse(res.Response);
                leaveLetter.officeDetail = data.OfficeDetail[0];
            });
            $.get('hrm/report/GetEmployeeWithRoles?rolesList=[3]', res => {
                leaveLetter.customData.letterApprovers = JSON.parse(res.Response);
                leaveLetter.layout();
                $('#btnPrint').bindPrintElementEvent();
            });
        });
    },

    layout: function () {
        let html =
            `<div class="row sub-module-container">
                    <div class="col-md-12">
                        <div class="card-body">
                            <form class="form-attendance-search">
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
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="प्रमाणित गर्ने *" id="EmployeeId2" name="EmployeeId2">
                                            <option value="">${localizer("-- Select office first --")}</option>
                                        </select>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="form-group col-md-6" style="margin-top:22px">
                                        <button type="submit" id="submit" class="btn-sm btn btn-primary"><i class="fa fa-search"></i></button>
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Monthly Attendance Report")}" class="btn-sm btn btn-default" id="btnPrint"><i class="fa fa-print"></i> ${localizer("Print")}</button>
                                    </div>
                                </div> 
                            </form>
                            <div class="formappend">
                            </div>
                        </div>
                    </div>
                </div>`;
        common.setWorkspace(html);
        common.validateForm('.form-attendance-search');
        $(".chosen-select").chosen({ width: "100%" });

        
        $.get('hrm/report/GetEmployeeWithRoles?rolesList=[3]', res => {
            let letterApprovers = JSON.parse(res.Response);
            $("#EmployeeId2").loadList({
                source: letterApprovers,
            });
        });

        let nMonth = dateMiti.getMonth();

        $('#FromMiti, #ToMiti').val(dateMiti.mitiFor());
        common.initNpDateMask();

        fiscalyear.get(function (response) {
            let options = `<option value ="">${localizer("-- Select --")}</option>`;
            (response || []).forEach(x => {
                options += `<option value="${x.Id}" ${x.IsActive ? 'selected' : response.length === 1 ? 'selected' : ''} data-start='${x.Start}'>${x.Name}</option>`;
            });
            $("#Year").html(options).trigger("change");
            $('#Year').trigger('chosen:updated');
        });

        $('#FromMiti, #ToMiti, #OfficeId').on('change', function () {
            let nDateFromValue = $('#FromMiti').val();
            let nDateToValue = $('#ToMiti').val();
            let officeId = $('#OfficeId').val();

            let changedId = $(this).attr('Id');

            if (nDateFromValue === '' || nDateToValue === '')
                return false;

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
                //$('#EmployeeId2').empty();
                //$('#EmployeeId2').append($('<option>', { value: '', text: localizer('-- Select office first --') }, '</option>'))
                //$('#EmployeeId2').trigger('chosen:updated');
                return false;
            }

        
            $.ajax({
                url: rootPath + "hrm/employee/LoadEmployeeDropdown",
                data: { nFromDate: nDateFromValue, nToDate: nDateToValue, officeId: officeId },
                success: function (response) {
                    common.parseResponse(response, function (response) {
                        $('#EmployeeId').loadList({
                            source: response,
                            employeeDD: true,
                            optionalLabel: response.length === 0 ? localizer('-- No employee found --') : response.length === 1 ? false : localizer('-- Select --')
                        })
                        //$('#EmployeeId2').loadList({
                        //    source: response,
                        //    employeeDD: true,
                        //    optionalLabel: response.length === 0 ? localizer('-- No employee found --') : response.length === 1 ? false : localizer('-- Select --')
                        //})
                        if (response.length === 1) {
                            $('#EmployeeId option:eq(1)').attr('selected', 'selected');
                            $('#EmployeeId').trigger('chosen:updated');
                            //$('#EmployeeId2 option:eq(1)').attr('selected', 'selected');
                            //$('#EmployeeId2').trigger('chosen:updated');
                        }
                    });
                }
            })
        });

        $('#FromMiti').trigger('change');
        $('#ToMiti').trigger('change');


        $('.form-attendance-search').getReportData({
            beforeSend: function () {
                var dateFrom = $("#FromMiti").val();
                var dateTo = $("#ToMiti").val();
                //var monthFrom = $("#Month").val();
                var officeId = $("#OfficeId").val();
                var employeeid = $("#EmployeeId").val();
                var employeeid2 = $("#EmployeeId2").val();
                if (dateFrom === "" || dateTo === "" || officeId === "" || employeeid === "" || employeeid2 === "") {
                    $.alert({
                        type: 'red',
                        icon: 'fas fa-exclamation',
                        title: '',
                        content: `<h4>${localizer("Please select dateFrom, dateTo, office and employee!")}</h4>`
                    });
                    return false;
                }
                showLoader();
                return true;
            },
            url: rootPath + 'hrm/report/getemployeeattendancereport',
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    leaveLetter.data = response[0].employeeAttendanceReport[0];
                    let absentdays = leaveLetter.data.AttendanceSummary.filter((day) => day.Status === "12_अनुपस्थित");
                    //leaveLetter.absentdays = absentdays.map(d => dateMiti.getMiti(d.Date));
                    leaveLetter.absentdays = absentdays.map(d => ({
                        ad: d.Date,                    
                        bs: dateMiti.getMiti(d.Date)
                    }));
                    $.get('hrm/report/GetEmployeeOffice?employeeId=' + $("#EmployeeId2").val(), res => {
                        leaveLetter.employee2 = JSON.parse(res.Response)[0];
                        //leaveLetter.employee2 = data.EmployeeOffice[0];
                        $.get('hrm/report/GetEmployeeOffice?employeeId=' + $("#EmployeeId").val(), res => {
                            leaveLetter.customData.employee1 = JSON.parse(res.Response)[0];
                            $.get('hrm/report/GetNepalSambat', res => {
                                leaveLetter.nepaliSambat = res.Response;
                                $.get('hrm/report/GetWord?num=' + leaveLetter.absentdays.length, res => {
                                    leaveLetter.customData.inWord = res.Response;
                                    leaveLetter.letterGenerator();
                                })
                            })
                        });
                    })
                });
                hideLoader();
            }
        });
    },

    letterGenerator: () => {
        let arr = getDateArray2();
        let data = leaveLetter.data;
        let bodyHtml = `

<div id="divprint">
    <div style="display: flex; flex-direction: column; padding: 0in 0.5in 0.5in 1in; font-size: 20px; font-family: kalimati;">
        <div style="text-align: center;">
            "शिवपुरी विकास र समृद्धिको आधार: शिक्षा, स्वास्थ्य, कृषि, पर्यटन र पूर्वाधार"
        </div>

        <div style="flex: 1; margin-top: 0.5in;">
            <div style="display: flex;">
                <div style="width: 20%;"><img id="logo" src="${getFinalfilePath(data.BasicDetail[0].Logo)}" alt="img" style="height: 100px; border-radius: 100%;"></div>
                <div style="text-align: center; flex: 1; padding-bottom:20px;">
                    <h3 style="margin: 5px;">स्थानीय सरकार</h3>
                    <h1 style="margin: 5px;">${leaveLetter.officeDetail.Name}</h1>
                    <!--<h3 style="margin: 5px;">${leaveLetter?.officeDetail?.Subtitle1 ?? ""}</h3>-->
                    <span style="font-weight: bolder;">${leaveLetter?.officeDetail?.Subtitle2 ?? ""}</span>
                </div>
                <div style="width: 20%; display: flex; justify-content: flex-end; align-items: flex-end;">
                    <!--<div>${data.BasicDetail[0].ReportSub3}</div>-->
                </div>
            </div>

            <div style="text-align: center; font-weight: bold;">(प्रशासन शाखा)</div>

            <div style="display: flex; justify-content: space-between;  padding:20px 0px;">
                <div>
                    <div>प.सं. ${fiscalyear.data[0].Name}/${((parseInt(fiscalyear.data[0].Name) +1)+'').substring(1)}</div>
                    <div>च.नं.</div>
                </div>
                <div>
                    <div>${data?.BasicDetail[0]?.ReportSub3 ?? ""}</div>
                    <div>मिति: ${dateMiti.getYear()}/${dateMiti.getMonth()}/${dateMiti.getMitiDay()}</div>
                    <div>${leaveLetter?.nepaliSambat ?? ""}</div>
                </div>
            </div>

            <div>
                <div>श्री ${data.BasicDetail[0].EmployeeName},</div>
                <div>${leaveLetter.customData.employee1.DesignationName}, ${leaveLetter.customData.employee1.LevelName}</div>
                <div>${leaveLetter.customData.employee1.OfficeName}, ${leaveLetter.customData.employee1.OfficeAddress}</div>
            </div>

            <div style="text-align: center; padding:20px 0px;">विषयः संचित विदा कट्टी सम्बन्धमा ।</div>

            <div style="text-align: justify; text-indent: 50px;">
                प्रस्तुत विषयमा मिति ${$('#FromMiti').val()} देखि ${$('#ToMiti').val() } सम्मको विधुतिय हाजिरी अभिलेखमा तपसिलको अवधिभर कार्यालयमा अनुपस्थित
                रहेको देखिएकोले तपाइको संचित विदाबाट जम्मा दिन ${leaveLetter.absentdays.length} (${leaveLetter?.customData?.inWord ?? ""}) कट्टी भएको देखिएकोहुँदा उक्त अवधीमा कार्यालयबाट अन्यत्र
                खटिइ उपस्थित हुन नसकेको भए सो कागजात सूचना प्रविधि शाखामा पेश गरि अभिलेख अद्यावधिक गर्नु हुन अनुरोध छ।
            </div>


            <div style="display: flex; justify-content: flex-end;">
                <div>
                    <div>${$('#EmployeeId2 option:selected').text().split('[')[0]}</div>
                    <div style="text-align: center;">${leaveLetter.employee2.LevelName || ''}</div>
                </div>
            </div>

                <div style="width: 60%;">
                    <span>तपसिल</span>
                    <table style="width: 100%; border-collapse: collapse; border: 1px solid #ddd;">
                        <thead>
                            <tr>
                                <th rowspan="2" style="padding: 8px; text-align: center; border: 1px solid #ddd;">
                                    क्र.सं.
                                </th>
                                <th colspan="4" style="padding: 8px; text-align: center; border: 1px solid #ddd;">
                                    अनुपस्थित रहेको अवधि
                                </th>
                                <th rowspan="2" style="padding: 8px; text-align: center; border: 1px solid #ddd;">
                                    कैफियत
                                </th>
                            </tr>
                            <tr>
                                <th style="padding: 8px; text-align: center; border: 1px solid #ddd;">महिना</th>
                                <th style="padding: 8px; text-align: center; border: 1px solid #ddd;">देखि</th>
                                <th style="padding: 8px; text-align: center; border: 1px solid #ddd;">सम्म</th>
                                <th style="padding: 8px; text-align: center; border: 1px solid #ddd;">दिन</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${arr.map((dat, index) => `
                            <tr>
                                <td style="padding: 8px; text-align: center; border: 1px solid #ddd;">${index + 1}</td>
                                <td style="padding: 8px; text-align: center; border: 1px solid #ddd;">${dat.monthName}</td>
                                 <td style="padding: 8px; text-align: center; border: 1px solid #ddd;">${dat.from}</td>
                                <td style="padding: 8px; text-align: center; border: 1px solid #ddd;">${dat.to}</td>
                                <td style="padding: 8px; text-align: center; border: 1px solid #ddd;">${dat.total}</td>
                                <td style="padding: 8px; text-align: center; border: 1px solid #ddd;">-</td>
                            </tr>`).join('')}
                            <tr>
                                <td colspan="4" style="padding: 8px; text-align: center; border: 1px solid #ddd;">
                                    जम्मा
                                </td>
                                <td style="padding: 8px; text-align: center; border: 1px solid #ddd;">
                                    ${arr.reduce((sum,
                                        current) => sum + current.total, 0)}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                
        </div>

        <div style="position: absolute; bottom: 10px;">सम्पर्क नं:${leaveLetter.officeDetail.Phone}, website:${leaveLetter.officeDetail.Website}, email: ${leaveLetter.officeDetail.Email}</div>
    </div>
</div>
        `;
        $('.formappend').html(bodyHtml);

    }
}

$(document).ready(function () {
    leaveLetter.init();
});
//function getDateArray2() {
//    let dateDiff = (d1, d2) => {
//        a = d1.split('-');
//        b = d2.split('-');
//        return parseInt(b[2]) - parseInt(a[2]);
//    }

//    t = []
//    s = leaveLetter.absentdays[0];
//    e = leaveLetter.absentdays[0];
//    for (let i = 1; i < leaveLetter.absentdays.length; i++) {
//        if (dateDiff(e, leaveLetter.absentdays[i]) === 1) {
//            e = leaveLetter.absentdays[i];
//        } else {
//            t.push([s.split('-')[2], e.split('-')[2], dateDiff(s, e) + 1]);
//            s = leaveLetter.absentdays[i];
//            e = leaveLetter.absentdays[i];
//        }
//    }
//    t.push([s.split('-')[2], e.split('-')[2], dateDiff(s, e) + 1]);
//    return t;
//}

function getDateArray2() {

    let dateDiff = (d1, d2) => {
        let a = d1.bs.split('-');
        let b = d2.bs.split('-');
        return parseInt(b[2]) - parseInt(a[2]);
    };

    let t = [];

    let s = leaveLetter.absentdays[0];
    let e = leaveLetter.absentdays[0];

    for (let i = 1; i < leaveLetter.absentdays.length; i++) {

        if (dateDiff(e, leaveLetter.absentdays[i]) === 1) {
            e = leaveLetter.absentdays[i];
        } else {
            t.push({
                monthName: dateMiti.getMonthName(s.ad), 
                from: parseInt(s.bs.split('-')[2]),
                to: parseInt(e.bs.split('-')[2]),
                total: dateDiff(s, e) + 1
            });
            s = leaveLetter.absentdays[i];
            e = leaveLetter.absentdays[i];
        }
    }

    t.push({
        monthName: dateMiti.getMonthName(s.ad),
        from: parseInt(s.bs.split('-')[2]),
        to: parseInt(e.bs.split('-')[2]),
        total: dateDiff(s, e) + 1
    });

    return t;
}


//function getDateArray() { //works for AD
//    let dateDiff = (d1, d2) => {
//        a = new Date(d1);
//        b = new Date(d2);
//        return b.getDate() - a.getDate();
//    }
//    t = []
//    s = leaveLetter.absentdays[0].Date
//    e = leaveLetter.absentdays[0].Date
//    for (let i = 1; i < leaveLetter.absentdays.length; i++) {
//        if (dateDiff(e, leaveLetter.absentdays[i].Date)===1) {
//            e = leaveLetter.absentdays[i].Date;
//        } else {
//            t.push([new Date(s).getDate(), new Date(e).getDate(), dateDiff(s,e)+1]);
//            s = leaveLetter.absentdays[i].Date
//            e = leaveLetter.absentdays[i].Date
//        }
//    }
//    t.push([new Date(s).getDate(), new Date(e).getDate(), dateDiff(s, e) + 1]);
//    return t;
//}

    //select Ns from NepalSambat where[Date] = convert(date, getdate())