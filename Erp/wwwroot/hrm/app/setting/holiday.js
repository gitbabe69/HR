var holiday = {
    data: [],
    userInfo: null,
    grid: null,
    disableBefore: null,
    disableAfter: null,
    remainingDaysOfSummerWinterLeave: 0,
    init: function () {
        $(document).on('click', '[data-nav="holiday"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="holiday"]');
            common.setTitle(localizer("Holiday"));
            holiday.layout();
            holiday.get(function () {
                holiday.print();
            });
            holiday.getUserInfo();
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="holiday-list"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },
    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getholiday',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    holiday.data = response;
                    holiday.data.forEach(function (val) {
                        val.FromDate = dateMiti.getMiti(val.FromDate);
                        val.ToDate = dateMiti.getMiti(val.ToDate);
                    });
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },

    getUserInfo: function (onSuccess = () => { }) {
        $.get(rootPath + 'hrm/setup/getuserinfo', res => {
            common.parseResponse(res, response => {
                holiday.userInfo = response[0];
                holiday.userInfo.Permission = JSON.parse(holiday.userInfo.Permission);
                onSuccess();
            });
        })
    },
    print: function () {
        
        holiday.grid = $('[data-list="holiday-list"]').dxDataGrid({
            dataSource: holiday.data,
            allowColumnReordering: true,
            allowColumnResizing: true,
            columnAutoWidth: true,
            groupPanel: {
                visible: true
            },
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
                storageKey: "holiday-list"
            },
            showRowLines: true,
            showBorders: true,
            columns: [{
                dataField: 'Title',
                caption: localizer("Name"),
                allowGrouping: false,
                cellTemplate: function (cellInfo, options) {
                    $("<a />").attr("href", "javascript:void(0)").append(options.data.Title).on("click", function () {
                        holiday.edit(options.data);
                    }).appendTo(cellInfo);
                }
            },
            {
                dataField: 'Alias',
                caption: localizer('Alias'),
                allowGrouping: false
            },
            {
                dataField: 'ProvinceName',
                caption: localizer('Province'),
                cellTemplate: function (cellInfo, options) {
                    if (options.data.ProvinceId === "[0]") {
                        $(cellInfo).text(localizer("All"));
                    }
                    else {
                        $(cellInfo).text(options.data.ProvinceName);
                    }
                },
                width:'110'
            },
            {
                dataField: 'OfficeName',
                caption: localizer('Office'),
                cellTemplate: function (cellInfo, options) {
                    if (options.data.OfficeId === "[0]") {
                        $(cellInfo).text(localizer("All"));
                    }
                    else {
                        $(cellInfo).text(options.data.OfficeName);
                    }
                },
                width:'150'
            },
            {
                dataField: 'ReligionName',
                caption: localizer('Religion'),
                cellTemplate: function (cellInfo, options) {
                    if (options.data.ReligionId === "[0]") {
                        $(cellInfo).text(localizer("All"));
                    }
                    else {
                        $(cellInfo).text(options.data.ReligionName);
                    }
                }
            },
            {
                dataField: 'CasteName',
                caption: localizer('Caste'),
                cellTemplate: function (cellInfo, options) {
                    if (options.data.CasteId === "[0]") {
                        $(cellInfo).text(localizer("All"));
                    }
                    else {
                        $(cellInfo).text(options.data.CasteName);
                    }
                }
            },
            {
                dataField: 'FromDate',
                allowGrouping: false,
                caption: localizer("From Miti"),
                filterOperations: ["=", ">", "<"]
            },
            {
                dataField: 'ToDate',
                allowGrouping: false,
                caption: localizer("To Miti"),
                filterOperations: ["=", ">", "<"]
            },
            {
                dataField: 'ApplyTo',
                caption: localizer('Apply To'),
                cellTemplate: function (cellInfo, options) {
                    if (options.data.ApplyTo === "0") {
                        $(cellInfo).text(localizer("All"));
                    }
                    else if (options.data.ApplyTo === "1") {
                        $(cellInfo).text(localizer("Male"));
                    }
                    else if (options.data.ApplyTo === "2") {
                        $(cellInfo).text(localizer("Female"));
                    }
                },
                headerFilter: {
                    dataSource: [
                        {
                            text: localizer("All"),
                            value: "0"
                        },
                        {
                            text: localizer("Male"),
                            value: "1"
                        },
                        {
                            text: localizer("Female"),
                            value: "2"
                        }
                    ]
                },
                allowGrouping: true
            },
            {
                dataField: "Id",
                caption: localizer("Action"),
                width: "auto",
                alignment: "center",
                allowFiltering: false,
                allowGrouping: false,
                allowSorting: false,
                cellTemplate: function (cellInfo, options) {
                    $("<a />").attr("href", "javascript:void(0)").append('<i class="nav-icon fas fa-times font-weight-bold"></i>').on("click", function () {
                        holiday.delete(options.data);
                    }).appendTo(cellInfo);
                }
            }],
            onToolbarPreparing: function (e) {

                e.toolbarOptions.items.unshift({
                    location: "after",
                    widget: "dxButton",
                    options: {
                        text: localizer("Add New"),
                        width: 136,
                        onClick: function (e) {
                            holiday.create();
                        }
                    }
                },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("holiday-list");
                            holiday.print();
                        }
                    });
            },
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizes: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Holiday') + ")",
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
            title: data ? localizer("Edit Holiday") : localizer("Create Holiday"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-holiday">
                                    <input type="hidden" name="Id" id="Id" data-val="true">
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Province")}" id="ProvinceId" name="ProvinceId" multiple="multiple" data-req="true" data-placeholder="${localizer("Select province")}" ></select>
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}" id="OfficeId" name="OfficeId" multiple="multiple" data-req="true" data-placeholder="${localizer("Select province first")}"></select>
                                    </div>
                                     <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Department")}" id="DepartmentId" name="DepartmentId" multiple="multiple" data-req="true" data-placeholder="${localizer("Select office first")}"></select>
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Name")}" data-req="true" class="form-control" id="Title" />
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Alias")}" data-req="true" class="form-control" id="Alias" />
                                    </div>
                                    
                                    ${globalSetting.data.IsSummerWinterLeaveApplied ? `<div class="form-group">
                                      <div class="form-check">
                                        <input type="checkbox" class="form-check-input" data-label="हिउँदे वा बर्खे विदा हो?" id="IsSummerWinterLeave" name="IsSummerWinterLeave" value="true">
                                         <label class="form-check-label" for="IsSummerWinterLeave"> हिउँदे वा बर्खे विदा हो? </label>
                                      </div>
                                    </div>` : ``}
                                    <div id="holiday-remaining" class="mb-2">
                                        <label class="text-info"><span id="remaining-days"></span> Days of Summer Winter Leave Remaining </label>
                                    </div>
                                    <div class="form-group">
                                        <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer("From Miti")}" id="FromDate" data-req="true" data-change="holiday.onDateChange()">
                                    </div>
                                    <div class="form-group">         
                                        <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer("To Miti")}" id="ToDate" data-req="true" data-change="holiday.onDateChange()">
                                            <span class="control-label text-danger" id="lblMessage"></span>                                       
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Apply To")}" id="ApplyTo">
                                            <option value="0">${localizer("-- All --")}</option>
                                            <option value="1">${localizer("Male")}</option>
                                            <option value="2">${localizer("Female")}</option>
                                        </select>
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Religion")}" id="ReligionId" name="ReligionId" multiple="multiple" data-req="true"></select>
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Caste")}" id="CasteId" name="CasteId" multiple="multiple" data-req="true"></select>
                                    </div>

                                    <div class="form-group">
                                      <div class="form-check">
                                        <input type="checkbox" class="form-check-input" data-label="${localizer("For Impaired ?")}" id="IsImpaired" name="IsImpaired" value="true">
                                         <label class="form-check-label" for="IsImpaired"> ${localizer("For Impaired ?")} </label>
                                      </div>
                                    </div>
                                    <div class="form-group">
                                      <div class="form-check">
                                        <input type="checkbox" class="form-check-input" data-label="Is Half Day?" id="IsHalfDay" name="IsHalfDay" value="true">
                                         <label class="form-check-label" for="IsHalfDay"> Is Half Day? </label>
                                      </div>
                                    </div>

                                    
                                    <div class="form-group form-footer  float-right">
                                        <button type="submit" class="btn btn-primary btn-sm" data-style="expand-left">${localizer("Save")}</button>
                                        <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer("Close")}</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                        `;
                } return html;
            },

            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },
            onOpenBefore: function () {
                let frm = _confirm.$content.find('.form-holiday');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });

                commonCall.getProvince(function (response) {
                    //if (permission.hasPermission('Administrator')) {
                        response.splice(0, 0, { Id: 0, Name: localizer("All") });
                    //}
                    _confirm.$content.find("#ProvinceId").loadList({
                        source: response,
                        optionalLabel: false,
                        afterLoad: function () {
                            response.splice(0, 1);
                        }
                    });
                });

                religion.get(function (response) {
                    response.splice(0, 0, { Id: 0, Name: localizer("All") });
                    _confirm.$content.find('#ReligionId').loadList({
                        source: response,
                        optionalLabel: false,
                        afterLoad: function () {
                            response.splice(0, 1);
                        }
                    });
                });
                caste.get(function (response) {
                    response.splice(0, 0, { Id: 0, Name: localizer("All") });
                    _confirm.$content.find('#CasteId').loadList({
                        source: response,
                        optionalLabel: false,
                        afterLoad: function () {
                            response.splice(0, 1);
                        }
                    });
                });
                $("#holiday-remaining").hide()

                function dropdownSelection(dropdown, evt, params) {
                    params = params || {};
                    let $dd = $(dropdown);
                    let count = $dd.find(":selected").length;

                    if (params.selected && params.selected == 0) {
                        $dd.children("option").not(":selected").attr("disabled", "disabled");
                    }
                    if (params.deselected && params.deselected == 0) {
                        $dd.children("option").removeAttr("disabled");
                    }
                    if (params.selected && params.selected != 0) {
                        $dd.children('option[value="0"]').attr("disabled", "disabled");
                    }
                    if (params.deselected && params.deselected != 0 && count === 0) {
                        $dd.children('option[value="0"]').removeAttr("disabled");
                    }
                    $dd.trigger("chosen:updated");
                }


                $("#ProvinceId").on("change", function (evt, params) {
                    dropdownSelection(this, evt, params);

                    let pId = $('#ProvinceId').val();

                    office.getaccprovince(function (response) {
                        if (permission.hasPermission('Administrator')) {
                            response.splice(0, 0, { Id: 0, Name: localizer("All") });
                        }

                        _confirm.$content.find('#OfficeId').loadList({
                            source: response,
                            optionalLabel: false,
                            afterLoad: function () {
                                response.splice(0, 1);
                                if (holiday.userInfo && holiday.userInfo.Permission.includes(2))
                                    $('#OfficeId').val([holiday.userInfo.OfficeId]).trigger('chosen:updated').trigger('change');
                            }
                        });
                        $('#OfficeId').trigger('chosen:updated');
                    }, pId);                      
                });

                $("#OfficeId").on("change", function (evt, params) {
                    dropdownSelection(this, evt, params);

                    let officeId = $('#OfficeId').val();

                    if (officeId && officeId.length > 0) {
                        department.getAccOffice(function (departments) {
                            if (!departments || departments.length === 0) {
                                departments = [{ Id: 0, Name: localizer("All") }];
                            } else {
                                departments.splice(0, 0, { Id: 0, Name: localizer("All") });
                            }

                            _confirm.$content.find('#DepartmentId').loadList({
                                source: departments,
                                optionalLabel: false
                            });
                            if (departments.length === 1) {
                                _confirm.$content.find('#DepartmentId').val([0]);
                            } else {
                                _confirm.$content.find('#DepartmentId').val([]);
                            }
                            $('#DepartmentId').trigger('chosen:updated');
                        }, officeId);
                    } else {
                        _confirm.$content.find('#DepartmentId').loadList({
                            source: [],
                            optionalLabel: localizer("Select office first")
                        });
                        $('#DepartmentId').trigger('chosen:updated');
                    }
                });

                $("#DepartmentId").on("change", function (evt, params) {
                    dropdownSelection(this, evt, params);
                });

                $("#IsSummerWinterLeave").on("change", function () {

                    if (!$(this).is(":checked")) {
                        $("#holiday-remaining").hide();
                        return;
                    }

                    var officeId = $("#OfficeId").val();
                    if (!officeId) {
                        toastr.error("Office not selected");
                        return;
                    }

                    $.ajax({
                        url: rootPath + "hrm/setup/GetPreviousSummerWinterLeaveOfSameYear?officeId=" + officeId,
                        method: "GET",
                        success: function (data) {

                            var utilizedDays = parseInt(data[0].NumberOfDays, 10) || 0;
                            var remainingDays = 45 - utilizedDays;

                            holiday.remainingDaysOfSummerWinterLeave = remainingDays;

                            $("#holiday-remaining").show();

                            $("#remaining-days").text(remainingDays);
                            debugger;
                        },
                        error: function () {
                            toastr.error("There was an error while fetching number of remaining days");
                        }
                    });
                });

                $("#ToDate").on("change", function () {
                    const fromDate = $("#FromDate").val()
                    const toDate = $(this).val()

                    const dateDiff = dateMiti.dateDiff(fromDate, toDate)
                    console.log(dateDiff, holiday.remainingDaysOfSummerWinterLeave, dateDiff > holiday.remainingDaysOfSummerWinterLeave)
                    if (dateDiff > holiday.remainingDaysOfSummerWinterLeave) {
                        toastr.error("Sorry, Not Enough Holiday Days Available. Available Days:" + holiday.remainingDaysOfSummerWinterLeave)
                        $(this).val("")
                    }
                })



                $("#ReligionId").on("change", function (evt, params) {
                    var count = $("#ReligionId :selected").length;
                    if (params.selected && params.selected == 0) {
                        $(this).children('option').not(':selected').each(function () {
                            $(this).attr('disabled', 'disabled');
                        });
                    }
                    if (params.deselected && params.deselected == 0) {
                        $(this).children('option').each(function () {
                            $(this).removeAttr('disabled');
                        });
                    }
                    if (params.selected && params.selected != 0) {
                        $(this).children('option[value="0"]').attr('disabled', 'disabled');
                    }
                    if (params.deselected && params.deselected != 0 && count == 0) {
                        $(this).children('option[value="0"]').removeAttr('disabled');
                    }
                    $('#ReligionId').trigger('chosen:updated');
                });

                $("#CasteId").on("change", function (evt, params) {
                    var count = $("#CasteId :selected").length;
                    if (params.selected && params.selected == 0) {
                        $(this).children('option').not(':selected').each(function () {
                            $(this).attr('disabled', 'disabled');
                        });
                    }
                    if (params.deselected && params.deselected == 0) {
                        $(this).children('option').each(function () {
                            $(this).removeAttr('disabled');
                        });
                    }
                    if (params.selected && params.selected != 0) {
                        $(this).children('option[value="0"]').attr('disabled', 'disabled');
                    }
                    if (params.deselected && params.deselected != 0 && count == 0) {
                        $(this).children('option[value="0"]').removeAttr('disabled');
                    }
                    $('#CasteId').trigger('chosen:updated');
                });
        
            },
            onContentReady: function () {

                if (holiday.userInfo && holiday.userInfo.Permission.includes(2)) {
                    
                    //$('#ProvinceId, #OfficeId').prop('disabled', true).trigger("chosen:updated");
                    $('#ProvinceId').val([holiday.userInfo.ProvinceId]).trigger('change').trigger('chosen:updated');
                    $('#OfficeId').val([holiday.userInfo.OfficeId]).trigger('change').trigger('chosen:updated');
                    $('#ProvinceId, #OfficeId').attr("readonly", true) .css("pointer-events", "none").trigger("chosen:updated");
                }

                let frm = _confirm.$content.find('.form-holiday');

                $('#Title', frm).focus();
                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);                       
                        holiday.onDateChange();
                        common.populateMultiSelect('#ProvinceId', data ? data.ProvinceId : null);

                        var selecteProvince = $("#ProvinceId").val();
                        if (selecteProvince == 0) {
                            $("#ProvinceId").children('option').not(':selected').each(function () {
                                $(this).attr('disabled', 'disabled');
                            });
                        }
                        else {
                            $("#ProvinceId").children('option[value="0"]').attr('disabled', 'disabled');
                        }
                        $('#ProvinceId').trigger('chosen:updated');
                        let pId = $('#ProvinceId').val();
                        office.getaccprovince(function (response) {
                            response.splice(0, 0, { Id: 0, Name: localizer("All") });

                            _confirm.$content.find('#OfficeId').loadList({
                                source: response,
                                optionalLabel: false,
                                afterLoad: function () {
                                    response.splice(0, 1);
                                }
                            });

                            common.populateMultiSelect('#OfficeId', data ? data.OfficeId : null);
                            var selectedoffice = $("#OfficeId").val();
                            if (selectedoffice == 0) {
                                $("#OfficeId").children('option').not(':selected').each(function () {
                                    $(this).attr('disabled', 'disabled');
                                });
                            }
                            else {
                                $("#OfficeId").children('option[value="0"]').attr('disabled', 'disabled');
                            }
                            $('#OfficeId').trigger('chosen:updated');

                            let oId = data.OfficeId ? JSON.parse(data.OfficeId) : [];

                            department.getAccOffice(function (departments) {
                                departments.splice(0, 0, { Id: 0, Name: localizer("All") });
                                _confirm.$content.find('#DepartmentId').loadList({
                                    source: departments,
                                    optionalLabel: false
                                });

                                common.populateMultiSelect('#DepartmentId', data.DepartmentId);
                                let selectedDept = $("#DepartmentId").val();
                                if (selectedDept == 0) {
                                    $("#DepartmentId option").not(':selected').attr('disabled', 'disabled');
                                } else {
                                    $("#DepartmentId option[value='0']").attr('disabled', 'disabled');
                                }

                                $('#DepartmentId').trigger('chosen:updated');
                            }, oId);

                        }, pId);
                       
                        common.populateMultiSelect('#ReligionId', data ? data.ReligionId : null);
                        common.populateMultiSelect('#CasteId', data ? data.CasteId : null);

                        //select and deselect the options

                        var selectedReligion = $("#ReligionId").val();
                        if (selectedReligion == 0) {
                            $("#ReligionId").children('option').not(':selected').each(function () {
                                $(this).attr('disabled', 'disabled');
                            });
                        }
                        else {
                            $("#ReligionId").children('option[value="0"]').attr('disabled', 'disabled');
                        }
                        var selectedCaste = $("#CasteId").val();
                        if (selectedCaste == 0) {
                            $("#CasteId").children('option').not(':selected').each(function () {
                                $(this).attr('disabled', 'disabled');
                            });
                        }
                        else {
                            $("#CasteId").children('option[value="0"]').attr('disabled', 'disabled');
                        }
                        $('#ReligionId').trigger('chosen:updated');
                        $('#CasteId').trigger('chosen:updated');
                        $('#ApplyTo').trigger('chosen:updated');

                        
                    }, 200);
                }   
                
                frm.submitForm({
                    url: rootPath + 'hrm/setup/postholiday',
                    onSuccess: function (response) {
                        _confirm.close();
                        holiday.layout();
                        holiday.get(function () {
                            holiday.print();
                        });
                    }
                });
            }
        });
    },
    edit: function (ctx) {
        let data = common.find(holiday.data, ctx.Id);
        holiday.create(data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/setup/deleteholiday/' + ctx.Id, ctx.Name,
            function () {
                holiday.layout();
                holiday.get(function () {
                    holiday.print();
                });
            });
    },
    onDateChange: function () {
        $("#lblMessage").text('');
        var fromdate = $("#FromDate").val();       
        var todate = $("#ToDate").val();
        if (todate === "") {
            $("#ToDate").val(fromdate);
        }
        
        var datefrom = fromdate.split("-");
        holiday.disableBefore = datefrom[0].trim() + '-' + datefrom[1].trim() + '-' + datefrom[2].trim();
        $("#ToDate").attr('data-disable-before', holiday.disableBefore);

        if (todate !== "") {
            var dateto = todate.split("-");
            holiday.disableAfter = dateto[0].trim() + '-' + dateto[1].trim() + '-' + dateto[2].trim();
            $("#FromDate").attr("data-disable-after", holiday.disableAfter);
        }
        common.initNpDateMask();        
       
        if (fromdate > todate && todate !== "") {
            $("#lblMessage").text(localizer('* Start date(From Date) cannot be greater than end date(To date)'));
            $("#ToDate").val(fromdate);
        }
    }
   
};

$(document).ready(function () {
    holiday.init();
    globalSetting.get()
});

