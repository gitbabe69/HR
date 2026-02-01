var leaveType = {
    data: [],
    grid: null,
    isCalAsPerAtt: false,
    isCalAsPerDRN: false,
    isCalAsPerHA: false,
    init: function () {
        $(document).on('click', '[data-nav="leave-type"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="leave-type"]');
            common.setTitle(localizer("Leave Type"));
            //for showing the seat column we need to clear the localstorage
            localStorage.removeItem("leave-type");

            leaveType.layout();
            leaveType.get(function (response) {
                leaveType.print(response[0].LeaveTypeDetail);
            });

        });
    },

    layout: function () {
        let html =
            `<div class="row sub-module-container">
             <div class="col-md-12">
                <div class="card-body">
                    <div data-list="leave-type"></div>
                </div>
            </div>
        </div>`;
        common.setWorkspace(html);
    },

    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getleavetype',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    leaveType.isCalAsPerAtt = response[0].IsLeaveCalAsPerAtt
                    leaveType.isCalAsPerDRN = response[0].IsLeaveCalAsPerDRNightShift
                    leaveType.isCalAsPerHA = response[0].IsLeaveCalAsPerHoliAtt
                    leaveType.isSummerWinterLeave = response[0].IsSummerWinterLeave
                    leaveType.data = response[0].LeaveTypeDetail;
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },

    print: function (response) {
        leaveType.grid = $('[data-list = leave-type]').dxDataGrid({
            dataSource: response,
            allowColumnReordering: true,
            allowColumnResizing: true,
            columnAutoWidth: true,
            //groupPanel: {
            //    visible: true
            //},
            columnChooser: {
                enabled: true,
                mode: "select"
            },
            searchPanel: {
                visible: true,
                width: 300,
                placeholder: localizer("Search..."),
                highlightSearchText: true
            },
            headerFilter: {
                allowSearch: true,
                searchTimeout: 1,
                visible: true
            },
            filterRow: {
                visible: true
            },
            stateStoring: {
                enabled: true,
                type: "localStorage",
                storageKey: "leave-type"
            },
            showRowLines: true,
            showBorders: true,
            columns: [{
                dataField: 'Name',
                caption: localizer('Name'),
                cellTemplate: function (cellInfo, options) {
                    $("<a />").attr("href", "javascript:void(0)").append(options.data.Name).on("click", function () {
                        leaveType.edit(options.data);
                    }).appendTo(cellInfo);
                }
            },
            {
                dataField: 'Alias',
                caption: localizer('Alias')
            },
            {
                alignment: "left",
                dataField: 'DefaultValue',
                caption: localizer('Default Value'),
            },
            {
                alignment: "left",
                dataField: 'MaximumLimit',
                caption: localizer('Maximum Limit')
            },
            {
                alignment: "left",
                dataField: 'IsTransferable',
                caption: localizer('Transferable'),
                visible: false
            },
            {
                alignment: "left",
                dataField: 'IncludeWeekDay',
                caption: localizer('Include WeekDay'),
                visible: false
            },
            {
                alignment: "left",
                dataField: "IsTotalAbsentApplicable",
                caption: localizer('Absent Applicable'),
                visible: false
            },
            {
                alignment: "left",
                dataField: 'IncludeHoliday',
                caption: localizer('Include Holiday'),
                visible: false,
                allowGrouping: false,

            },
            {
                alignment: 'left',
                dataField: 'IsCalculateAsPerAttendance',
                visible: leaveType.isCalAsPerAtt,
                caption: localizer('As per attendance'),
                allowGrouping: false,
                cellTemplate: function (c, o) {
                    if (o.value == true) {
                        $("<div />").append(localizer('Yes')).appendTo(c);
                    }
                    else {
                        $("<div />").append(localizer('No')).appendTo(c);
                    }
                }
            },
            {
                alignment: 'left',
                dataField: 'IsCalculateAsPerDRNightShift',
                visible: leaveType.isCalAsPerDRN,
                caption: localizer('As per duty roaster night shift'),
                allowGrouping: false,
                cellTemplate: function (c, o) {
                    if (o.value == true) {
                        $("<div />").append(localizer('Yes')).appendTo(c);
                    }
                    else {
                        $("<div />").append(localizer('No')).appendTo(c);
                    }
                }
            },
            {
                alignment: 'left',
                dataField: 'IsCalculateAsPerHolidayAttendance',
                visible: leaveType.isCalAsPerHA,
                caption: localizer('As per holiday attendance'),
                allowGrouping: false,
                cellTemplate: function (c, o) {
                    if (o.value == true) {
                        $("<div />").append(localizer('Yes')).appendTo(c);
                    }
                    else {
                        $("<div />").append(localizer('No')).appendTo(c);
                    }
                }
            },
            {
                alignment: "left",
                dataField: 'DisplayOrder',
                caption: localizer('Display Order')
            },
            {
                dataField: 'ApplyTo',
                caption: localizer('Apply To'),
                cellTemplate: function (cellInfo, options) {
                    if (options.data.ApplyTo === 0) {
                        $(cellInfo).text(localizer("All"));
                    }
                    else if (options.data.ApplyTo === 1) {
                        $(cellInfo).text(localizer("Male"));
                    }
                    else if (options.data.ApplyTo === 2) {
                        $(cellInfo).text(localizer("Female"));
                    }
                },
                headerFilter: {
                    dataSource: [
                        {
                            text: localizer("All"),
                            value: 0
                        },
                        {
                            text: localizer("Male"),
                            value: 1
                        },
                        {
                            text: localizer("Female"),
                            value: 2
                        }
                    ]
                },
                allowGrouping: true
            },
            {
                dataField: 'Id',
                caption: localizer("Action"),
                width: "auto",
                alignment: "center",
                allowFiltering: false,
                allowGrouping: false,
                allowSorting: false,
                cellTemplate: function (cellInfo, options) {
                    $("<a />").attr("href", "javascript:void(0)").append('<i class="nav-icon fas fa-times font-weight-bold"></i>').on("click", function () {
                        leaveType.delete(options.data);
                    }).appendTo(cellInfo);
                }
            },
            {
                dataField: 'IsSummerWinterLeave',
                caption: localizer("Apply Summer Winter Vacation"),
                width: "auto",
                //alignment: "center",
                allowFiltering: false,
                visible: false,
                allowGrouping: false,
                allowSorting: false,
                cellTemplate: function (cellInfo, options) {


                }
            }

            ],
            onToolbarPreparing: function (e) {

                e.toolbarOptions.items.unshift({
                    location: "after",
                    widget: "dxButton",
                    options: {
                        text: localizer("Add New"),
                        width: 136,
                        onClick: function (e) {
                            leaveType.create();
                        }
                    }
                }, {
                    locateInMenu: 'always',
                    text: localizer('Reset Layout'),
                    onClick: function () {
                        localStorage.removeItem("leave-type");
                        leaveType.layout();
                        leaveType.get(function (response) {
                            leaveType.print(response[0].LeaveTypeDetail);
                        });
                    }
                });
            },
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizes: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Leave Type') + ")",
                showInfo: true,
                showNavigationButtons: true,
                showPageSizeSelector: true,
                visible: true
            }
        }).dxDataGrid('instance');
    },

    create: function (data) {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: data ? localizer("Edit Leave Type") : localizer("Create Leave Type"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-leavetype">
                                    <input type="hidden" name="Id" id="Id" data-val="true" />
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Name")}" data-req="true" class="form-control" id="Name" name="Name"/>
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Alias")}" data-req="true" class="form-control" id="Alias" name="Alias" />
                                    </div>
                                    <div class="form-group">
                                        <input type="number" data-label="${localizer("Default Value")}" value="0" class="form-control form-control-sm" id="PredetermindLeaveDays" name="DefaultValue"/>
                                    </div>
                                    <div class="form-group MaximumLimitHide">
                                        <input type="number" data-label="${localizer("Maximum Limit")}" value="0" class="form-control form-control-sm" id="MaximumLimit" name="MaximumLimit" />
                                    </div>
                                    <div class="form-group row">
                                        <div class="col-md-6">
                                            <label class="checkbox checkbox-success">
                                                <input type="checkbox" data-label="Transferable" id="IsTransferable" name="IsTransferable" value="true"/>
                                                <span>${localizer("Transferable")}</span><span class="checkmark">
                                                </span>
                                            </label>
                                        </div>
                                        <div class="col-md-6">
                                            <label class="checkbox checkbox-success">
                                                <input type="checkbox" id="IncludeWeekDay" name="IncludeWeekDay" value="true"/>
                                                <span>${localizer("Include WeekDay")}</span><span class="checkmark">
                                                </span>
                                            </label>
                                        </div>
                                        <div class="col-md-6 mt-3">
                                          <label class= "checkbox checkbox-success" >
                                          <input type="checkbox" id ="IsTotalAbsentApplicable" name="IsTotalAbsentApplicable" value="true"  />
                                          <span> ${localizer("Absent Applicable")}</span><span class="checkmark">
                                          </span>
                                          </label>
                                        </div>
                                        <div class="col-md-6 mt-3">
                                            <label class="checkbox checkbox-success">
                                                <input type="checkbox" id="IncludeHoliday" name="IncludeHoliday" value="true"/>
                                                <span>${localizer("Include Holiday")}</span><span class="checkmark">
                                                </span>
                                            </label>
                                        </div>`;
                    if (leaveType.isCalAsPerAtt) {
                        html +=
                            `<div class="col-md-6 mt-3">
                                <label class="checkbox checkbox-success">
                                    <input type="checkbox" id="IsCalculateAsPerAttendance" name="IsCalculateAsPerAttendance" value="true"/>
                                    <span>${localizer("Calculate As Per Attendance")}</span><span class="checkmark">
                                    </span>
                                </label>
                            </div>`;
                    }
                    if (leaveType.isCalAsPerDRN) {
                        html +=
                            `<div class="col-md-6 mt-3">
                                <label class="checkbox checkbox-success">
                                    <input type="checkbox" id="IsCalculateAsPerDRNightShift" name="IsCalculateAsPerDRNightShift" value="true"/>
                                    <span>${localizer("Calculate As Per DutyRoater Night Shift")}</span><span class="checkmark">
                                    </span>
                                </label>
                            </div>`;
                    }
                    if (leaveType.isCalAsPerHA) {
                        html +=
                            `<div class="col-md-6 mt-3">
                                <label class="checkbox checkbox-success">
                                    <input type="checkbox" id="IsCalculateAsPerHolidayAttendance" name="IsCalculateAsPerHolidayAttendance" value="true"/>
                                    <span>${localizer("Calculate As Per Holiday Attendance")}</span><span class="checkmark">
                                    </span>
                                </label>
                            </div>`;
                    }
                    //if (leaveType.isSummerWinterLeave) {
                    if (globalSetting.data.IsSummerWinterLeaveApplied) {
                        html += `<div class="col-md-6 mt-3">
                                <label class="checkbox checkbox-success">
                                    <input type="checkbox" id="IsSummerWinterLeave" name="IsSummerWinterLeave" value="true"/>
                                    <span>${localizer("Apply Summer Winter Vacation")}</span><span class="checkmark">
                                    </span>
                                </label>
                            </div>`;
                    }
                    //}
                    html += '</div>';
                    if (leaveType.isCalAsPerHA) {
                        html += `<div class="form-group">
                                        <input type="text" data-label="${localizer("Collapse after x days of earning")}" class="form-control" id="CollapseAfterDayCount" name="CollapseAfterDayCount" />
                                    </div>`;
                    }

                    html += `
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Apply To")}" id="ApplyTo">
                                            <option value="0">${localizer("-- All --")}</option>
                                            <option value="1">${localizer("Male")}</option>
                                            <option value="2">${localizer("Female")}</option>
                                        </select>
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Display Order")}" data-req="true" class="form-control" id="DisplayOrder" name="DisplayOrder"/>
                                    </div>
                                    <div class="form-group form-footer float-right">
                                        <button type="submit" class="btn btn-primary btn-sm" data-style="expand-left">${localizer("Save")}</button>
                                        <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer("Close")}</button>
                                    </div>
                                </form>
                            </div>
                        </div>`;
                }
                return html;
            },

            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },

            onContentReady: function () {
                let frm = _confirm.$content.find('.form-leavetype');
                common.validateForm(frm);
                $('#Name', frm).focus();

                //Calculating max display number and add one
                var DNo = {
                    DisplayOrder: leaveType.data != null && leaveType.data.length > 0 ? Enumerable.from(leaveType.data).max("$.DisplayOrder") + 1 : 1
                };
                _confirm.$content.find('#DisplayOrder').val(DNo.DisplayOrder);

                $(".MaximumLimitHide").hide();
                $("#IsTransferable").click(function () {
                    if ($(this).is(":checked")) {
                        $(".MaximumLimitHide").show();
                    }
                    else {
                        $(".MaximumLimitHide").hide();
                    }
                });

                if (data) {
                    //setTimeout(function () {
                    common.populateData(frm, data);
                    if (data.IsTransferable === true) {
                        $(".MaximumLimitHide").show();
                    }
                    $("#IsTransferable").click(function () {
                        if ($(this).is(":checked")) {
                            $(".MaximumLimitHide").show();
                        }
                        else {
                            $(".MaximumLimitHide").hide();
                            $("#MaximumLimit").val(0);
                        }
                    });
                    //}, 100);
                    $('#ApplyTo').trigger('chosen:updated');
                }
                frm.submitForm({
                    url: rootPath + 'hrm/setup/postleavetype',
                    onSuccess: function () {
                        _confirm.close();
                        leaveType.layout();
                        leaveType.get(function (response) {
                            leaveType.print(response[0].LeaveTypeDetail);
                        });
                    }
                });
            }

        });
    },

    edit: function (ctx) {
        let data = common.find(leaveType.data, ctx.Id);
        leaveType.create(data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/setup/deleteleavetype/' + ctx.Id, ctx.Name,
            function () {
                leaveType.layout();
                leaveType.get(function (response) {
                    leaveType.print(response[0].LeaveTypeDetail);
                });
            });
    }

};
$(document).ready(function () {
    leaveType.init();
});