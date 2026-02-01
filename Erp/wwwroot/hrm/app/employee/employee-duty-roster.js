var employeeDutyRoster = {
    shifts: [],
    data: [],
    leaves: [],
    visits: [],
    holidays :[],
    OfficeId: null,
    startDate: null,
    endDate: null,
    grid: null,
    form: '#form-employeeDutyRoster',
    init: function () {
        $(document).on('click', '[data-nav="employeeDutyRoster"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="employeeDutyRoster"]');
            common.setTitle(localizer('Staff Duty Shift Management'));
            employeeDutyRoster.layout();
            shifts = [];
            startDate = null;
            endDate = null;
            OfficeId = null;
            
        });
        $(document).on('click', '#btnBulkDutyRoster', function (e)
        {
            e.preventDefault();
            dutyRosterBulk.create();
        });
    },

    layout: function () {
        let html =
            `<form id="form-employeeDutyRoster">

               <div class="d-flex justify-content-end mb-2">
                    <button type="button" class="btn btn-sm btn-primary" id="btnBulkDutyRoster"><i class="fa fa-users"></i>${localizer("Bulk Duty Roster")}</button>             
               </div>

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
                    <div class="col-md-3">
                       <div class="form-group">
                           <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}*" id="OfficeId" name="OfficeId"></select>
                       </div>
                    </div>
                    <div class="col-md-3">
                        <div class="form-group">
                            <input type="text" class="fc form-control-sm mask-np-date" data-req="true" id="FromDate" data-label="${localizer("From Miti")}" />
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="form-group">
                            <input type="text" class="fc form-control-sm mask-np-date" id="ToDate" data-req="true" data-label="${localizer("To Miti")}" />
                        </div>
                    </div>
                    <div class="col-md-3">
                        <button type="submit" class="btn btn-primary mt-4 btn-sm"  data-style="expand-right"> <i class="fa fa-search"></i></button>
                         <button type="button" class="btn-sm collapsed mt-4 btn btn-default " data-toggle="collapse" data-target="#data-collapse" aria-expanded="false"><i class="fa fa-filter"></i> ${localizer("Additional search option")}</button>
                    </div>
                </div>
            </form > `;
        html += "<div data-list='employee-shifts'></div>";
        html += '<div class="form-group form-footer roster-save-btn d-none">';
        html += `<button type="submit" class="btn btn-primary btn-rounded ladda-button float-right mr-4" data-style="expand-left"><span class="ladda-label">${localizer("Save")}</span></button>`;
        html += '</div>';

        common.setWorkspace(html);
        common.validateForm(employeeDutyRoster.form);
        $(".chosen-select").chosen({ width: "100%" });
        $("#FromDate").val(dateMiti.mitiFor());
        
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
        $('#LevelId').on('change', function () {
            let levelId = $('#LevelId').val();
            if (levelId > 0) {
                designation.get(function (dgdata) {
                    $('#DesignationId').loadList({
                        source: (dgdata[0].DesignationDetail || []).filter(x => x.LevelId === parseInt(levelId)),
                        optionalLabel: localizer('-- All --')
                    });
                    $('#DesignationId').trigger('chosen:updated');
                })
            }
        });

        $(employeeDutyRoster.form).getReportData({
            url: rootPath + 'hrm/setup/getemployeedutyrostershifts',
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    //response[0].Holidays = response[0].Holidays || [];
                    employeeDutyRoster.shifts = response[0].Shifts || [];
                    employeeDutyRoster.shifts.push({
                        Id: -1,
                        Name: "Day Off"
                    });
                    employeeDutyRoster.shifts.push({
                        Id: -2,
                        Name: "Night Off"
                    });
                    employeeDutyRoster.leaves = response[0].Leaves || [];
                    employeeDutyRoster.visits = response[0].Visits || [];
                    employeeDutyRoster.holidays = response[0].Holidays || [];
                    let shiftsCode = [];
                    let codeSuccess = false;
                    let charCount = 1;

                    // generate shift code from first letters of shifts untill they are unique
                    while (!codeSuccess && charCount <= 5) {
                        shiftsCode = [];
                        employeeDutyRoster.shifts.forEach((x) => {
                            shiftsCode.push({
                                Id: x.Id,
                                Title: x.Name.substring(0, charCount).toUpperCase()
                            });
                        });
                        if (Enumerable.from(shiftsCode).distinct(x => x.Title).toArray().length === employeeDutyRoster.shifts.length) {
                            codeSuccess = true;
                        }
                        else {
                            charCount++;
                        }
                    }

                    // modifying dataSource for edit
                    let dataSource = response[0].Employees || [];
                    dataSource.forEach((y) => {
                        let duties = (response[0].DutyRosters || []).filter(x => x.EmployeeId === y.EmployeeId);
                        duties.forEach((z) => {
                            if (y[z.Date]) {
                                y[z.Date].push(z.ShiftId);
                            }
                            else {
                                let a = [];
                                a.push(z.ShiftId);
                                y[z.Date] = a;
                            }
                        });

                        let dayOffs = (response[0].DayOffs || []).filter(x => x.EmployeeId === y.EmployeeId);
                        dayOffs.forEach((z) => {
                            if (y[z.Date]) {
                                y[z.Date].push(-1);
                            }
                            else {
                                let a = [];
                                a.push(-1);
                                y[z.Date] = a;
                            }
                        });

                    });

                    employeeDutyRoster.OfficeId = $("#OfficeId").val();
                    let fromDate = dateMiti.getDateFromMiti($("#FromDate").val());
                    let toDate = dateMiti.getDateFromMiti($("#ToDate").val());
                    let duration = moment(toDate).diff(fromDate, 'days') + 1;
                    let loopFrom = fromDate;
                    let columns = [
                        {
                            dataField: "EmployeeId",
                            dataType: "string",
                            caption: localizer("Name"),
                            allowEditing: false,
                            cellTemplate: function (c, o) {
                                c.append(eval("o.data.Name") + "<br/>[" + parseString(eval("o.data.EmployeeNo")) + "]");
                            }
                        }

                    ];
                    employeeDutyRoster.startDate = fromDate;
                    employeeDutyRoster.endDate = toDate;
                    for (let i = 0; i < duration; i++) {
                        let nepDate = dateMiti.getMiti(loopFrom);
                        let temp = nepDate.split('-');
                        let day = temp[temp.length - 1];
                        //let holidayMatch = response[0].Holidays.find(x => x.Date === loopFrom);
                        let dayOfWeek = moment(loopFrom).format('dddd');
                        // for leave

                        var a = {};
                        a.width = 200;
                        a.date = loopFrom;
                        a.allowEditing = true;
                        a.dataField = loopFrom;
                        a.caption = nepDate;
                        a.allowSorting = false;
                        a.editCellTemplate =  tagBoxEditorTemplate;
                        //a.headerCellTemplate = function (c) {
                        //    c.append(day + "<br/> " + dayOfWeek + (holidayMatch ? " (" + holidayMatch.Title + ")" : ""));
                        //};
                        //a.cssClass = ((moment(loopFrom).format('dddd') === response[0].WeekEndDay || holidayMatch) ? "redColumn" : "");
                        a.lookup = {
                            dataSource: response[0].Shifts,
                            valueExpr: "Id",
                            displayExpr: "Name"
                        };
                        a.alignment = "center";
                        a.cellTemplate = function (container, options) {
                            let date = options.column.date;

                            let leaves = employeeDutyRoster.leaves.filter(c => c.EmployeeId === parseInt(options.data.EmployeeId));
                            let leave = ((leaves || []).find(x => moment(date).isBetween(x.DateFrom, x.DateTo, null, '[]')));

                            let visits = employeeDutyRoster.visits.filter(c => c.EmployeeId === parseInt(options.data.EmployeeId));
                            let visit = ((visits || []).find(x => moment(date).isBetween(x.DateFrom, x.DateTo, null, '[]')));

                            let holidays = employeeDutyRoster.holidays.filter(c => c.EmployeeId === parseInt(options.data.EmployeeId));
                            let holiday = ((holidays || []).find(x => moment(date).isBetween(x.DateFrom, x.DateTo, null, '[]')));
                            let text = '';
                            //if (leave) {
                            //    container.text(leave.Name + ' -(' + localizer("Leave") + ')');
                            //}
                            //else if (visit) {
                            //    container.text(visit.Name + ' -(' + localizer("Visit") + ')');
                            //}
                            //else if (holiday) {
                            //    container.text(holiday.Name + ' -(' + localizer("Holiday") + ')');
                            //}
                            //else if (codeSuccess) {
                            //    let text = (options.value || []).map(function (element) {
                            //        let temp = shiftsCode.find(x => x.Id === element);
                            //        if (temp)
                            //            return "<span " + (element === -1 ? 'day-off' : '') + " data-letter='" + (temp ? temp.Title : "") + "'></span>";
                            //    }).join(" ");
                            //    container.html(text);
                            //}
                            //else {
                            //    let noBreakSpace = "\u00A0",
                            //        text = (options.value || []).map(function (element) {
                            //            return options.column.lookup.calculateCellValue(element);
                            //        }).join(", ");
                            //    container.text(text || noBreakSpace).attr("title", text);
                            //}
                            if (leave) {
                                text += (leave.Name + ' -(' + localizer("Leave") + ') ');
                            }
                            if (visit) {
                                text += (visit.Name + ' -(' + localizer("Visit") + ') ');
                            }
                            if (holiday) {
                                text += (holiday.Name +' ');
                            }
                            if (codeSuccess) {
                                text += (options.value || []).map(function (element) {
                                    let temp = shiftsCode.find(x => x.Id === element);
                                    if (temp)
                                        return "<span " + (element === -1 ? 'day-off' : '') + " data-letter='" + (temp ? temp.Title : "") + "'></span>";
                                }).join(" ");
                                
                            }
                            let noBreakSpace = "\u00A0";
                            text += (options.value || []).map(function (element) {
                                return options.column.lookup.calculateCellValue(element);
                            }).join(", ");

                            container.html(text || noBreakSpace).attr("title", text);
                        };
                        columns.push(a);
                        
                        loopFrom = moment(loopFrom).add(1, 'days').format("YYYY-MM-DD");
                    }

                    employeeDutyRoster.grid = $("[data-list='employee-shifts']").dxDataGrid({
                        editing: {
                            mode: "cell",
                            allowUpdating: true
                        },
                        elementAttr: {
                            "data-table": "employeeDutyRoster"
                        },
                        onCellPrepared: function (c) {
                            if (c.column.date && c.rowType === 'data') {
                                let empId = c.row.data ? c.row.data.EmployeeId : null;
                                let leaves = employeeDutyRoster.leaves.filter(c => c.EmployeeId === parseInt(empId));
                                (leaves || []).forEach((x) => {
                                    if (moment(c.column.date).isBetween(x.DateFrom, x.DateTo, null, '[]')) {
                                        c.cellElement.addClass('leave-cell');
                                        c.column.IsInLeave = true;
                                    }
                                });
                                let visits = employeeDutyRoster.visits.filter(c => c.EmployeeId === parseInt(empId));
                                (visits || []).forEach((x) => {
                                    if (moment(c.column.date).isBetween(x.DateFrom, x.DateTo, null, '[]')) {
                                        c.cellElement.addClass('visit-cell');
                                        c.column.IsInVisit = true;
                                    }
                                });
                                let holidays = employeeDutyRoster.holidays.filter(c => c.EmployeeId === parseInt(empId));
                                (holidays || []).forEach((x) => {
                                    if (moment(c.column.date).isBetween(x.DateFrom, x.DateTo, null, '[]')) {
                                        c.cellElement.addClass('holiday-cell');
                                        c.column.IsInHoliday = true;
                                    }
                                });
                            }

                        },
                        paging: {
                            enabled: false
                        },
                        dataSource: dataSource,
                        columnAutoWidth: true,
                        columns: columns,
                        autoColumnWidth: true,
                        showRowLines: true,
                        showBorders: true,
                    }).dxDataGrid('instance');
                });
                $('.roster-save-btn').removeClass('d-none');
            }
        });

        $('.roster-save-btn').on("click", function () {
            let data = employeeDutyRoster.grid.getDataSource();
            if (data === null) {
                common.displayError("Nothing to save!");
            }
            else {
                let items = data._items;
                let postData = [];
                $(items).each(function (idx, val) {
                    Object.entries(val).forEach((entry) => {
                        if (moment(entry[0]).isValid()) {
                            $(entry[1]).each(function (i, v) {
                                let obj = {
                                    Date: entry[0],
                                    EmployeeId: val.EmployeeId
                                };
                                obj.shift = v;
                                obj.isDayOff = (v === -1 ? true : false);
                                postData.push(obj);
                            });
                        }
                    });

                });
                $.ajax({
                    url: rootPath + "hrm/setup/savedutyroster",
                    data: { model: postData, startDate: employeeDutyRoster.startDate, endDate: employeeDutyRoster.endDate, OfficeId: employeeDutyRoster.OfficeId },
                    method: "post",
                    success: function (response) {
                        common.handleMessage(response);
                    }
                });
            }
        });
    }

}

$(document).ready(function () {
    employeeDutyRoster.init();
});

function tagBoxEditorTemplate(cellElement, cellInfo) {

    return $("<div>").dxTagBox({
        dataSource: employeeDutyRoster.shifts,
        value: cellInfo.value,
        valueExpr: "Id",
        displayExpr: "Name",
        //disabled: cellInfo.column.IsInLeave || cellInfo.column.IsInVisit,
        searchTimeout: 1,
        //showSelectionControls: true,
        //maxDisplayedTags: 3,
        //showMultiTagOnly: false,
        //applyValueMode: "useButtons",
        searchEnabled: true,
        onValueChanged: function (e) {
            if ((e.value).includes(-1) && e.value.length > 1) {
                common.displayError("Dayoff and shift cannot be in a same day.");
            }
            else {
                cellInfo.setValue(e.value);
            }
        },
        onSelectionChanged: function (e) {
            cellInfo.component.updateDimensions();
        }
    });
}