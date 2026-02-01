var officeDevice = {
    data: [],
    grid: null,
    init: function () {
        $(document).on('click', '[data-nav="office-device"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="office-device"]');
            common.setTitle(localizer("Office Device"));
            officeDevice.layout();
            officeDevice.get(function () {
                officeDevice.print();
            });
            
        });
    },

    layout: function () {
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="office-device-list"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },

    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getofficedevice',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    officeDevice.data = response;
                    response.forEach(function (val) {
                        $.ajax({
                            url: rootPath + 'hrm/setup/getofficedevicestatus',
                            data: { deviceIp: val.DeviceIp },
                            type: 'Post',
                            success: function (ipStatus) {
                                val.StatusIp = ipStatus;
                            }
                        });
                    });
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },

    getaccoffice: function (onSuccess, oId) {
        $.post(rootPath + 'hrm/setup/getofficedeviceaccoffice', { oId: oId }, function (response) {
            common.parseResponse(response, function (response) {
                if (common.isFunction(onSuccess)) {
                    onSuccess(response);
                }
            });
        });
    },

    print: function () {
        department.grid = $('[data-list="office-device-list"]').dxDataGrid({
            dataSource: officeDevice.data,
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
                placeholder: localizer('Office Device Search..'),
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
                storageKey: "office-device-list"
            },
            showRowLines: true,
            showBorders: true,
            columns: [
                {
                    dataField: 'OfficeName',
                    caption: localizer('Office'),
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append(options.data.OfficeName).on("click", function () {
                            officeDevice.edit(options.data);
                        }).appendTo(cellInfo);
                    }
                },
                {
                    dataField:"StatusIp",
                    caption: localizer('Status'),
                    cellTemplate: function (cellInfo, options) {
                        if (options.data.StatusIp === "On")
                        {
                            $(cellInfo).append(`<span class="text-success center">On</span>`);
                        }
                        else if (options.data.StatusIp === "Off")
                        {
                            $(cellInfo).append(`<span class="text-danger center">Off</span>`);
                        }
                    }
                },
                {
                    dataField: 'LicenseNo',
                    caption: localizer('License No'),
                    alignment: 'left'
                },
                {
                    dataField: 'DeviceSerialNo',
                    caption: localizer('Serial No'),
                },
                {
                    dataField: 'DeviceIp',
                    caption: localizer('Device IP'),
                },
                {
                    dataField: 'Port',
                    caption: localizer('Port No'),

                },
                {
                    dataField: 'DisplayOrder',
                    caption: localizer('Display Order'),
                    alignment: 'left'
                },
                {
                    dataField: 'Remarks',
                    caption: localizer('Remarks'),
                    alignment: 'left',
                    visible: false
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
                            officeDevice.delete(options.data);
                        }).appendTo(cellInfo);
                        //$(cellInfo).append(`<a href="javascript:;" data-id="${options.value}" data-name="${options.data.OfficeName} आईपी: ${options.data.DeviceIp}" onclick="officeDevice.delete(this)" class="text-danger mr-2"><i class="nav-icon fas fa-times font-weight-bold"></i></a>`);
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
                            officeDevice.create();
                        }
                    }
                },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("office-device-list");
                            officeDevice.print();
                        }
                    });
            },
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizes: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Office Device') + ")",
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
            title: data ? localizer("Edit Office Device") : localizer("Create Office Device"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-office-device">
                                    <input type="hidden" name="Id" id="Id" data-val="true">
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}" id="OfficeId" name="OfficeId" data-req="true"></select>
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Device Type")}" id="DeviceType" name="DeviceType" data-req="true">
                                            <option value="">${localizer("-- Select --")}</option>
                                        <option value="1">${localizer("Time Watch")}</option>
                                        <option value="2">${localizer("ZK Device")}</option>
                                        <option value="3">${localizer("Digicom")}</option>
                                        <option value="4">${localizer("AI Face")}</option>
                                        <option value="5">${localizer("Time Watch AI Face")}</option>
                                        <option value="6">${localizer("HIKVISION")}</option>
                                        </select>
                                    </div>
                                    <div class="form-group">
                                        <input type="number" data-label="${localizer("License No")}" data-req="true" class="form-control" id="LicenseNo" value="1261" readonly/>
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Serial No")}" data-req="true" class="form-control" id="DeviceSerialNo" />
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Device IP")}" data-req="true" class="form-control" id="DeviceIp" placeholder="000.000.000.000"/>
                                    </div>
                                    <div class="form-group">
                                        <input type="number" data-label="${localizer("Port No")}" data-req="true" class="form-control" id="Port" readonly/>
                                    </div>
                                    <div class="form-group">
                                        <input type="number" data-label="${localizer("Display Order")}" data-req="true" class="form-control" id="DisplayOrder" />
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Remarks")}" class="form-control" id="Remarks"/>
                                    </div>
                                    <div class="form-group form-footer  float-right">
                                        <button type="submit" id ="SaveOfficeDevice" class="btn btn-primary btn-sm" data-style="expand-left" disabled>${localizer("Save")}</button>
                                        <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer("Close")}</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                        `;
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
            onOpenBefore: function () {
                let frm = _confirm.$content.find('.form-office-device');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });

                //office.get(function (response) {
                //    if (response.length === 1) {
                //        _confirm.$content.find('#OfficeId').loadList({
                //            source: response,
                //            optionalLabel: '--- Select ---'
                //        });
                //        $("#OfficeId option:eq(1)").attr("selected", "selected");
                //    }
                //    else if (response.length > 1) {
                //        _confirm.$content.find('#OfficeId').loadList({
                //            source: response,
                //            optionalLabel: '--- Select ---'
                //        });
                //    }
                //});
                office.get(function (response) {
                    _confirm.$content.find('#OfficeId').loadList({
                        source: response.OfficeDetail
                    });
                    if (response.OfficeDetail.length === 1) {
                        $("#OfficeId option:eq(1)").attr("selected", "selected");
                    }
                });



                $("#DeviceType", _confirm.$content).on("change", function () {
                    var id = $(this).val();
                    if (id === "1" || id === "4" || id ==="5" ) {
                        $("#Port", _confirm.$content).val(5005);
                    }
                    else if (id === "2") {
                        $("#Port", _confirm.$content).val(4370);
                    }
                    else if (id === "3") {
                        $("#Port", _confirm.$content).val(5500);
                    }
                });

                var deviceIp = $('#DeviceIp');
                deviceIp.inputmask({
                    alias: "ip",
                    "placeholder": "0"
                });

            },
            onContentReady: function () {
                let frm = _confirm.$content.find('.form-office-device');
                common.validateForm(frm);
                //$('#OfficeId', frm).focus();
                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);
                        $('#OfficeId').trigger('chosen:updated');
                        $('#DeviceType').trigger('chosen:updated');
                        if ($('#OfficeId').val()) {
                            $('#SaveOfficeDevice').prop('disabled', false);
                        }
                    }, 150);
                } else {
                    $('#SaveOfficeDevice').prop('disabled', false);
                }

                //Calculating max display number and add one
                var DNo = {
                    DisplayOrder: officeDevice.data.length > 0 ? Enumerable.from(officeDevice.data).max("$.DisplayOrder") + 1 : 1
                };
                _confirm.$content.find('#DisplayOrder').val(DNo.DisplayOrder);

                //frm.submitForm({
                //    url: rootPath + 'hrm/setup/PostOfficeDevice', 
                //    onSuccess: function (response) {
                //        _confirm.close();
                //        officeDevice.layout();
                //        officeDevice.get(officeDevice.print);
                //        console.log(" PostOfficeDevice Response:", response);
                //    }
                //});


                $("#SaveOfficeDevice").on("click", function (event) {
                    event.preventDefault();
                    let officeId = $("#OfficeId").val();
                    if (!officeId) {
                        common.displayInfoMessage(localizer("Please select OfficeId before Submitting."));
                        return;
                    }

                    let formData = $(".form-office-device").serializeArray(); 
                    let selectedOfficeName = $("#OfficeId option:selected").text().trim();
                    let selectedDeviceName = $('#DeviceType option:selected').text().trim();

                    formData.push({ name: "OfficeName", value: selectedOfficeName });
                    formData.push({ name: "DeviceName", value: selectedDeviceName });

                    $.ajax({
                        url: rootPath + 'hrm/setup/PostOfficeDevice',
                        type: 'POST',
                        data: $.param(formData),
                        success: function (response) {
                            if (response.HasError) {
                                hideLoader();
                                common.handleError(response);
                                return false;
                            }
                            common.handleMessage(response);

                            _confirm.close();
                            officeDevice.layout();
                            officeDevice.get(officeDevice.print);
                            //console.log("PostOfficeDevice Response:", response);
                        },
                        error: function (xhr, status, error) {
                            console.error("Error:", xhr.responseText);
                        }
                    });
                });







            
              
            }
        });
    },
   
    edit: function (ctx) {
        let data = common.find(officeDevice.data, ctx.Id);
        officeDevice.create(data);
    },
    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/setup/deleteofficedevice/' + ctx.Id, ctx.OfficeName,
            function () {
                officeDevice.layout();
                officeDevice.get(officeDevice.print());
            });
    }
};

$(document).ready(function () {
    officeDevice.init();
});