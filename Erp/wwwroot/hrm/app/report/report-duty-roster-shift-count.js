var dutyRosterShiftCount = {
    data: [],
    grid: null,
    init: function () {
        $(document).on('click', '[data-nav="duty-roster-shift-count"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="duty-roster-shift-count"]');
            common.setTitle(localizer('duty-roster-shift-count'));
            dutyRosterShiftCount.layout();
            $('#btnExcel').exportDataToExcel();
            $('#btnPrint').bindPrintElementEvent();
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
                                        <button type="submit" id="submit" class="btn-sm btn btn-primary"><i class="fa fa-search"></i></button>
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Duty Roster Shift Count")}" class="btn-sm btn btn-default" id="btnExcel"><i class="fa fa-file-export"></i> ${localizer("Export in excel")}</button>
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Duty Roster Shift Count")}" class="btn-sm btn btn-default" id="btnPrint"><i class="fa fa-print"></i> ${localizer("Print")}</button>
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

        $('#Year, #Month, #OfficeId').on('change', function () {
            let nYearValue = $('#Year').val();
            let nMonthValue = $('#Month').val();
            let officeId = $('#OfficeId').val();


            if (!(nYearValue) || !(nMonthValue) || !(officeId)) {
                $('#EmployeeId').empty();
                $('#EmployeeId').append($('<option>', { value: '', text: localizer('-- Select office first --') }, '</option>'))
                $('#EmployeeId').trigger('chosen:updated');
                return false;
            }

            $.ajax({
                url: rootPath + "hrm/employee/loadDutyRosterEmployeeDropdown",
                data: { nYearValue: nYearValue, nMonthValue: nMonthValue, officeId: officeId },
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

        office.getDROffice(function (response) {
            $("#OfficeId").loadList({
                source: response,
            });
            if (response.length === 1) {
                $("#OfficeId option:eq(1)").attr("selected", "selected");
                $('#OfficeId').trigger('chosen:updated');
                $('#OfficeId').trigger('change');
            }
        });

        $('.form-attendance-search').getReportData({
            beforeSend: function () {
                var year = $("#Year").val();
                var month = $("#Month").val();
                var officeId = $("#OfficeId").val();
                var employeeid = $("#EmployeeId").val();
                if (year === "" || officeId === "" || month === "" || employeeid === "") {
                    $.alert({
                        type: 'red',
                        icon: 'fas fa-exclamation',
                        title: '',
                        content: `<h4>${localizer("Please select year, month, office and employee!")}</h4>`
                    });
                    return false;
                }
                showLoader();
                return true;
            },
            url: rootPath + 'hrm/report/getdutyrosteremployeeattendancereport',
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    dutyRosterShiftCount.data = response;
                    dutyRosterShiftCount.showShitCount();
                    let data = response[0].employeeAttendanceReport[0];
                    $("#logo").attr('src', getFinalfilePath(data.BasicDetail[0].Logo));
                    $("#reportTitle").text(data.BasicDetail[0].ReportTitle);
                    $("#reportSub1").text(data.BasicDetail[0].ReportSub1);
                    $("#reportSub2").text(data.BasicDetail[0].ReportSub2);
                    $("#reportSub3").text(data.BasicDetail[0].ReportSub3);
                    $("#reportAdd").text(data.BasicDetail[0].ReportAdd);
                    $("#officeName").text(data.BasicDetail[0].OfficeName);
                });
                hideLoader();
            }
        });
    },

    showShitCount: function () {
        var shiftCount = {};
        var employeeAttendances = dutyRosterShiftCount.data[0].employeeAttendanceReport[0].AttendanceSummary;
        employeeAttendances.forEach((ea) => {
            if (ea.EmployeeShift && ea.PunchedTime) {
                shiftCount[ea.EmployeeShift] = (shiftCount[ea.EmployeeShift] || 0) + 1
            }
        })
        var bodyHtml = `
        <div class="col-md-12">
                <div class="row">
                    <div class="col-md-12">
                        <h4>${localizer("Duty Roster Shift Count")}</h4>
                    </div>
                </div>
                <div class="table-responsive" id="divprint">
                    <table class="table table-sm table-hover table-striped table-bordered">
                        <thead class="text-black theadlist">
                            <tr>
                                <th>${localizer("Shift")}</th>
                                <th>${localizer("Count")}</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${Object.entries(shiftCount).map((item) => (
                                `<tr><td>${item[0]}</td><td>${item[1]} days</td></tr>`
                            )).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        $('.formappend').html(PrintHeader1(bodyHtml));
    }
}

$(document).ready(function () {
    dutyRosterShiftCount.init();
});


function PrintHeader1(table) {
    return `
    <div class="row">
    <div class="col-lg-12">
        <div class="wrapper wrapper-content animated fadeInDown no-margins no-padding padding-top-md">
            <div id="divprint" class="ibox-content p-xl no-padding">
                <div id="printpage" class="dataTable form-inline no-margins table-responsive">
                    <div class="table-responsive">
                        <table class="table table-bordered table-condensed" style="border: 1px solid #CCC;border-collapse: collapse;">
                            <thead>
                                <tr>
                                    <td colspan="9" style="text-align:center">
                                        <img src="/common/images/no-image.png" Id="logo" style="width:60px;height:60px;" />
                                        <h4 id="reportTitle"></h4>
                                        <h4 id="reportSub1"></h4>
                                        <h5 id="reportSub2"></h5>
                                        <h5 id="reportSub3"></h5>
                                        <h5 id="reportAdd"></h5>
                                        <h5>${localizer("Duty Roster Shift Count")}</h5>
                                        <h5 id="officeName"></h5>
                                    </td>
                                </tr>
                        </table>


                        <br /><br />
                        ${table}
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>
    `;
}
