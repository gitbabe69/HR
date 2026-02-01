var employeeEvent = {
    data: [],
    evtData: [],
    tfrData: [],
    grid: null,
    PISApp: false,
    dates: {
        disableAfter: null,
        //disableAfter: null,
        disableBefore: null,
    },
    //disableBefore: null,
    init: function () {
        $(document).on('click', '[data-tab="employeeEvent"]', function (e) {
            e.preventDefault();
            showLoader();
            employeeEvent.getEvent(function () {
                employeeEvent.get(function () {
                    employeeEvent.print();
                    let currentMiti = dateMiti.mitiFor().split('-');
                    let serviceDate = employeeEvent.data[0].DecisionDate;
                    let serviceMiti = serviceDate.split('-');
                    employeeEvent.dates.disableAfter = currentMiti[0].trim() + '-' + currentMiti[1].trim() + '-' + currentMiti[2].trim();
                    employeeEvent.dates.disableBefore = serviceMiti[0].trim() + '-' + serviceMiti[1].trim() + '-' + serviceMiti[2].trim();
                });
                hideLoader();
            });

        });
    },

    eventFormLayout: function () {
        let html = `<div data-list="event-list"></div>`;
        return html;
    },

    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/employee/getemployeeevent',
            data: { employeeID: $('#Id').val() },
            success: function (response) {
                common.parseResponse(response, function (response) {
                    employeeEvent.data = response.EventDetail;
                    debugger
                    employeeEvent.PISApp = response.Permission[0].PISApp;
                    employeeEvent.data.forEach(function (val) {
                        val.ServiceDate = dateMiti.getMiti(val.ServiceDate);
                        val.DecisionDate = dateMiti.getMiti(val.DecisionDate);
                    });
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response.EventDetail);
                    }
                });
            }
        });
    },

    getEvent: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/employee/getevent',
            data: { employeeId: $('#Id').val() },
            success: function (response) {
                common.parseResponse(response, function (response) {
                    employeeEvent.evtData = response;
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },

    getTransfer: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/employee/gettransfer',
            data: { employeeId: $('#Id').val() },
            success: function (response) {
                common.parseResponse(response, function (response) {
                    employeeEvent.tfrData = response;
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },

    print: function () {
        employeeEvent.grid = $('[data-list="event-list"]').dxDataGrid({
            dataSource: employeeEvent.data,
            showRowLines: true,
            showBorders: true,
            columnAutoWidth: true,
            allowColumnResizing: true,
            columns: [
                {
                    dataField: 'Event',
                    caption: localizer('Event'),
                    cellTemplate: function (cellInfo, options) {
                        cellInfo.text(localizer(options.data.Event));
                    }
                },
                {
                    dataField: 'DecisionDate',
                    caption: localizer('Decision Miti')
                },
                {
                    dataField: 'ServiceDate',
                    caption: localizer('Service Miti')
                },
                {
                    dataField: 'Office',
                    caption: localizer('Office')
                },
                {
                    dataField: 'Department',
                    caption: localizer('Department')
                },
                {
                    dataField: 'ServiceType',
                    caption: localizer('Service Type')
                },
                {
                    dataField: 'Level',
                    caption: localizer('Level')
                },
                {
                    dataField: 'Designation',
                    caption: localizer('Designation')
                },
                {
                    dataField: 'Remarks',
                    caption: localizer('Remarks')
                },
                {
                    dataField: 'Id',
                    caption: localizer('Action'),
                    width: 'auto',
                    alignment: "center",
                    visible: permission.hasPermission('Administrator'),
                    allowFiltering: false,
                    allowSorting: false,
                    allowGrouping: false,
                    cellTemplate: function (cellInfo, options) {

                        $("<a />").attr("href", "javascript:void(0)").addClass("text-primary mr-2").append('<i class="nav-icon fas fa-edit font-weight-bold"></i>').on("click", function () {
                                employeeEvent.edit(options.data);
                            }).appendTo(cellInfo);

                        if (employeeEvent.data.length != 1 && options.rowIndex == 0 && options.data.EventId != 1 && options.data.EventId != 8 && options.data.EventId != 9) {
                            $(cellInfo).append(`<a href="javascript:;" data-id="${options.value}" data-name="${localizer(options.data.Event)}" onclick="employeeEvent.delete(this)" class="text-danger"><i class="nav-icon fas fa-times text-danger font-weight-bold"></i></a>`);
                        }

                        if (options.data.EventId === 8) {
                            $(cellInfo).append(`<a href="javascript:;" data-id="${options.value}" data-name="${localizer(options.data.Event)}" onclick="employeeEvent.delete(this)"><i class="nav-icon fas fa-times font-weight-bold" style="color:#1bcbf2;"></i></a>`);
                        }

                    }
                }
            ],
            onToolbarPreparing: function (e) {
                let toolBarItems = [];
                if (employeeEvent.PISApp) {
                    e.toolbarOptions.items.push({
                        widget: 'dxButton',
                        location: 'after',
                        options: {
                            text: localizer("Add External Office"),
                            onClick: function () {
                                employeeEvent.employeeExternalOffice(8)
                            },
                        }
                    });
                }

                for (let dd = 0; dd < employeeEvent.evtData.length; dd++) {
                    //console.log(`Index: ${dd}, EventId: ${employeeEvent.evtData[dd].Id}, Name: ${employeeEvent.evtData[dd].Name}`);

                    e.toolbarOptions.items.unshift(

                        {
                            locateInMenu: 'always',
                            text: localizer(employeeEvent.evtData[dd].Name),
                            onClick: function () {
                                let eventId = employeeEvent.evtData[dd].Id;
                                //console.log('Clicked EventId:', eventId, 'Name:', employeeEvent.evtData[dd].Name);

                                if (eventId === 2) {
                                    employeeEvent.employeePromotion(eventId);
                                }
                                else if (eventId === 3) {
                                    employeeEvent.employeeTransfer(eventId);
                                }
                                else if (eventId === 4) {
                                    employeeEvent.employeeRetirement(eventId);
                                }
                                else if (eventId === 5) {
                                    employeeEvent.employeeSuspended(eventId);
                                }
                                else if (eventId === 6) {
                                    employeeEvent.employeeReEnrollment(eventId);
                                }
                                else if (eventId === 7) {
                                    employeeEvent.employeeDismissed(eventId);
                                }
                                else if (eventId === 9) { // || eventId === 12
                                    employeeEvent.employeeDeactivated(eventId);
                                }
                                else if (eventId === 10) {
                                    employeeEvent.employeeContractEnd(eventId);
                                }
                                else if (eventId === 11) {
                                    employeeEvent.employeeReContract(eventId);
                                }
                                else if (eventId === 12) {
                                    employeeEvent.employeeResigned(eventId);
                                }
                            }
                        });
                };

                if (employeeEvent.evtData.length == 0) {
                    e.toolbarOptions.items.unshift(
                        {
                            locateInMenu: 'always',
                            text: localizer("Active"),
                            onClick: function () {
                                employeeEvent.employeeReActivated();
                            }
                        });
                }
            }
        }).dxDataGrid('instance');
    },

    gridEdit: function (eventId, data) {
        let _confirmGridEdit = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: localizer('Edit Employee Event'),
            content: function () {
                let html = `
                    <div class="row col-md-12">
                        <div class="col-md-12">
                            <form class="form-gridEdit">
                                <input type="hidden" name="Id" />
                                <input type="hidden" name="EmployeeId" value="${$('#Id').val()}">
                                <input type="hidden" id="EventId" name="EventId" value="${eventId}">
                                <div class="form-group">
                                    <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Decision Miti")}" id="DecisionDate" name="DecisionDate" type="text" data-req="true" >
                                </div>
                                <div class="form-group">
                                    <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Service Miti")}" id="ServiceDate" name="ServiceDate" type="text" data-req="true">
                                </div>
                                <div class="form-group">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}" id="OfficeId" name="OfficeId"></select>
                                </div>
                                <div class="form-group">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Department")}" id="DepartmentId" name="DepartmentId"></select>
                                </div>
                                <div class="form-group">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Service Type")}" id="ServiceTypeId" name="ServiceTypeId"></select>
                                </div>
                                <div class="form-group">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Level")}" id="LevelId" name="LevelId"></select>
                                </div>

                                <div class="form-group">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Designation")}" id="DesignationId" name="DesignationId"></select>
                                </div>

                                <div class="form-group">
                                    <input class="form-control form-control-sm" data-label="${localizer("Remarks")}" id="Remarks" name="Remarks" type="text">
                                </div>

                                <div class="form-group form-footer float-right">
                                    <button type="submit" class="btn btn-sm btn-primary"> ${localizer("Update")} </button>
                                    <button type="button" class="btn btn-sm btn-light"> ${localizer("Close")} </button>
                                </div>
                         </form>
                      </div>
                </div>
                `;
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
                showLoader();
                let frm = _confirmGridEdit.$content.find('.form-gridEdit');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });

                office.getall(function (officeList) {

                    $('#OfficeId', frm).loadList({
                        source: officeList,
                        selectedValue: data ? data.OfficeId : null 
                    });

                    $('#OfficeId', frm).trigger('chosen:updated');

                    employeeEvent.loadDropDown(function () {

                        if (data) {
                            common.populateData(frm, data, true);
                            $("#LevelId", frm).trigger("change");
                            //$("#ServiceTypeId", frm).trigger("change");
                            //$("#DesignationId ", frm).trigger("change");


                            $('.chosen-select', frm).trigger('chosen:updated');
                        }

                        hideLoader();
                    }, frm);
                });

                $("#DecisionDate").on("change", function () {
                    employeeEvent.onDateChange();
                });

            },
            onContentReady: function () {
                let frm = _confirmGridEdit.$content.find('.form-gridEdit');
                hideLoader();
           
                frm.submitForm({
                    url: rootPath + 'hrm/employee/postemployeeevent',
                    onSuccess: function (response) {
                        _confirmGridEdit.close();
                        employeeEvent.getEvent();
                        employeeEvent.get(function () {
                            employeeEvent.print();
                        });
                    }
                });
            }
        });
    },


    employeePromotion: function (p) {
        let _confirmPromotion = $.confirm({
            closeIcon: true,
            type: 'dark',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: localizer('Employee Promotion'),
            content: function () {
                let html =
                    `<div class="row col-md-12">
                        <div class="col-md-12">
                            <form class="form-employeePromotion">
                                <input type="hidden" name="EmployeeId" value="${$('#Id').val()}">
                                <input type="hidden" id="EventId" name="EventId">
                                <input type="hidden" id="OfficeId" name="OfficeId">
                                <div class="form-group">
                                    <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Decision Miti")}" id="DecisionDate" name="DecisionDate" type="text" data-req="true" data-disable-after="${employeeEvent.dates.disableAfter}" data-disable-before="${employeeEvent.dates.disableBefore}">
                                </div>
                                <div class="form-group">
                                    <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Service Miti")}" id="ServiceDate" name="ServiceDate" type="text" data-req="true" data-disable-after="${employeeEvent.dates.disableAfter}" data-disable-before="${employeeEvent.dates.disableBefore}">
                                </div>
                                <div class="form-group">
                                    <select class="form-control form-control-sm othSection chosen-select" data-label="${localizer("Department")}" id="DepartmentId" data-req="true" name="DepartmentId"></select>
                                </div>
                                <div class="form-group">
                                    <select class="form-control form-control-sm othSection chosen-select" data-label="${localizer("Service Type")}" id="ServiceTypeId" data-req="true" name="ServiceTypeId"></select>
                                </div>
                                <div class="form-group">
                                    <select class="form-control form-control-sm othSection chosen-select" data-label="${localizer("Level")}" id="LevelId" data-req="true" name="LevelId"></select>
                                </div>
                                <div class="form-group">
                                    <select class="form-control form-control-sm othSection chosen-select" data-label="${localizer("Designation")}" id="DesignationId" data-req="true" name="DesignationId"></select>
                                </div>
                                <div class="form-group">
                                    <input class="form-control form-control-sm" data-label="${localizer("Remarks")}" id="Remarks" name="Remarks" type="text">
                                </div>
                                <div class="form-group form-footer float-right">
                                    <button type="submit" class="btn btn-sm btn-dark" data-style="expand-left">${localizer("Save")}</button>
                                    <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-light">${localizer("Close")}</button>
                                </div>
                            </form>
                        </div>
                    </div>`;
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
                showLoader();
                let frm = _confirmPromotion.$content.find('.form-employeePromotion');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });
                employeeEvent.loadDropDown(function () {
                    common.populateData(frm, employeeEvent.data[0], true);
                    $("#OfficeId", frm).trigger("change");
                    $("#LevelId", frm).trigger("change");
                    $("#DesignationId", frm).val(employeeEvent.data[0].DesignationId);
                    $('#DepartmentId').trigger('chosen:updated');
                    $('#ServiceTypeId').trigger('chosen:updated');
                    $('#LevelId').trigger('chosen:updated');
                    $('#DesignationId').trigger('chosen:updated');
                    $('#DecisionDate', frm).val('');
                    $('#ServiceDate', frm).val('');
                    $('#EventId', frm).val(p);
                    $('#Remarks', frm).val('');
                }, frm);

                $("#DecisionDate").on("change", function () {
                    employeeEvent.onDateChange();
                });
            },
            onContentReady: function () {
                let frm = _confirmPromotion.$content.find('.form-employeePromotion');
                hideLoader();
                frm.submitForm({
                    url: rootPath + 'hrm/employee/postemployeeevent',
                    onSuccess: function (response) {
                        _confirmPromotion.close();
                        employeeEvent.getEvent();
                        employeeEvent.get(function () {
                            employeeEvent.print();
                        });
                    }
                });
            }
        });
    },
    employeeTransfer: function (t) {

        let _confirmTransfer = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: localizer('Employee Transfer'),
            content: function () {
                let html =
                    `<div class="row col-md-12">
                        <div class="col-md-12">
                            <form class="form-employeeTransfer">
                                <input type="hidden" name="EmployeeId" value="${$('#Id').val()}">
                                <input type= "hidden" id="EventId" name="EventId" value="${t}">
                                <div class="form-group">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Transfer Type")}" id="TransferId" name="TransferId" data-req="true" data-non-reset></select>
                                </div>
                                <div class="form-group">
                                    <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Decision Miti")}" id="DecisionDate" name="DecisionDate" type="text" data-req="true" data-disable-after="${employeeEvent.dates.disableAfter}" data-disable-before="${employeeEvent.dates.disableBefore}">
                                </div>
                                <div class="form-group">
                                    <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Service Miti")}" id="ServiceDate" name="ServiceDate" type="text" data-req="true" data-disable-after="${employeeEvent.dates.disableAfter}" data-disable-before="${employeeEvent.dates.disableBefore}">
                                </div>
                                <div id="othSection">
                                    <div class="form-group">
                                        <select class="form-control form-control-sm othSection chosen-select" data-label="${localizer("Office")}" id="OfficeId" data-req="true" name="OfficeId"></select>
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm othSection chosen-select" data-label="${localizer("Department")}" id="DepartmentId" data-req="true" name="DepartmentId"></select>
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm othSection chosen-select" data-label="${localizer("Service Type")}" id="ServiceTypeId" data-req="true" name="ServiceTypeId"></select>
                                    </div>
                                    <div class="form-group">
                                    <select class="form-control form-control-sm othSection chosen-select" data-label="${localizer("Level")}" id="LevelId" data-req="true" name="LevelId"></select>
                                </div>
                                <div class="form-group">
                                        <select class="form-control form-control-sm othSection chosen-select" data-label="${localizer("Designation")}" id="DesignationId" data-req="true" name="DesignationId">
                                             <option value="">${localizer("-- Select level first --")}</option>  
                                        </select>
                                </div>
                                </div>
                                <div id="extSection" style="display: none;">
                                    <div class="form-group">
                                        <input class="form-control form-control-sm extSection" data-label="${localizer("Office Name")}" id="Office" name="OfficeName" type="text" data-req="true">
                                    </div>
                                    <div class="form-group">
                                        <input class="form-control form-control-sm extSection" data-label="${localizer("Department Name")}" id="Department" name="DepartmentName" type="text" data-req="true">
                                    </div>
                                    <div class="form-group">
                                        <input class="form-control form-control-sm extSection" data-label="${localizer("Service Type Name")}" id="ServiceType" name="ServiceTypeName" type="text" data-req="true">
                                    </div>
                                    <div class="form-group">
                                        <input class="form-control form-control-sm extSection" data-label="${localizer("Level Name")}" id="Level" name="LevelName" type="text" data-req="true">
                                    </div>
                                    <div class="form-group">
                                        <input class="form-control form-control-sm extSection" data-label="${localizer("Designation Name")}" id="Designation" name="DesignationName" type="text" data-req="true">
                                    </div>
                                </div>
                                <div class="form-group">
                                    <input class="form-control form-control-sm" data-label="${localizer("Remarks")}" id="Remarks" name="Remarks" type="text">
                                </div>
                                <div class="form-group">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("EmployeeType")}" id="EmployeeTypeId" name="EmployeeTypeId">
                                        <option value="">-- ${localizer("Select level first")} --</option>  
                                    </select>
                                </div>
                                <div class="form-group form-footer float-right">
                                    <button type="submit" class="btn btn-sm btn-primary" data-style="expand-left">${localizer("Save")}</button>
                                    <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm btn-light">${localizer("Close")}</button>
                                </div>
                            </form>
                        </div>
                    </div>`;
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
                showLoader();
                let frm = _confirmTransfer.$content.find('.form-employeeTransfer');

                +--6
                  
                const isTu = globalSetting.data.IsTu

                employeeEvent.loadDropDown(function () {
                    common.populateData(frm, employeeEvent.data[0], true);
                    $("#LevelId", frm).trigger("change");
                    $('#EventId', frm).val(t);
                    $("#DesignationId", frm).val(employeeEvent.data[0].DesignationId);
                    $('#LevelId').trigger('chosen:updated');
                    $('#DesignationId').trigger('chosen:updated');
                }, frm);
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });

                $('#TransferId', frm).on('change', function () {
                    var transferId = $('#TransferId', frm).val();

                    employeeEvent.getTransferOptions(frm, globalSetting.data.IsTu || false, transferId)


                    common.validateForm(frm);
                    $(frm).find(':input').not('#EventId').clearForm();

                    let eventId = $('#EventId', frm).val();
                    //$(frm).clearForm();
                    //$('#EventId', frm).val(eventId);
                    console.log(eventId);

                });

                employeeEvent.getTransfer(function (response) {

                    if (isTu) {
                        var officeList = [
                            { Id: 1, Name: "Internal" },
                            { Id: 1, Name: "External" },
                            { Id: 3, Name: "External To Internal" },
                            { Id: 2, Name: "Out Of TU" }
                        ];
                        if (response.length > 1) {
                            officeList = officeList.filter((_, index) => index !== 2);
                        }
                        response = officeList
                    }

                    $('#TransferId', frm).loadList({
                        source: response,
                        optionalLabel: null
                    });
                });

                office.getall(function (response) {

                    //let officeList = response;

                    //let officeList = response.filter(function (obj) {
                    //    return obj.Id !== currentOffice;
                    //});
                    let officeList = response;

                    let currentOffice = employeeEvent.data[0].OfficeId;
                    $('#OfficeId', frm).loadList({
                        source: officeList,
                        selectedValue: currentOffice
                    });

                    if (globalSetting.data.IsTu) {
                        setTimeout(() => {
                            $("#OfficeId", frm).val(currentOffice)
                            $("#OfficeId", frm).attr("disabled", true)
                            $("#OfficeId", frm).trigger("chosen:updated")
                        }
                            , 1000)
                    }

                });

                employeeType.get(function (response) {
                    $('#EmployeeTypeId', frm).loadList({
                        source: response
                    });
                    //$('#EmployeeTypeId').loadList({
                    //    source: response,
                    //    selectedValue: data ? data.EmployeeTypeId : null
                    //});
                });

                employeeEvent.loadDropDown(null, frm);

                $("#DecisionDate").on("change", function () {
                    employeeEvent.onDateChange();
                });

            },
            onContentReady: function () {

                let frm = _confirmTransfer.$content.find('.form-employeeTransfer');
                hideLoader();
                frm.submitForm({
                    url: rootPath + 'hrm/employee/postemployeeevent',
                    onSuccess: function (response) {
                        _confirmTransfer.close();
                        employeeEvent.getEvent();
                        employeeEvent.get(function () {
                            employeeEvent.print();
                        });
                    }
                });
            }
        });
    },

    getTransferOptions: function (frm, isTu, transferId) {

        if (transferId == 1) {
            $('#othSection', frm).show();
            $('#extSection', frm).hide();
            $('#othSection .othSection', frm)
                .attr('data-req', 'true')
                .attr('data-val', 'true');
            const innerText = $("#TransferId option:selected", frm).text()
            if (innerText == "Internal") {
                $("#OfficeId", frm).attr("disabled", true).trigger("chosen:updated")
            }
            else {
                $("#OfficeId", frm).removeAttr("disabled").trigger("chosen:updated")

            }

            $('#extSection .extSection', frm)
                .removeAttr('data-req')
                .removeAttr('data-val');
        }
        else if (transferId == 2) {

            $('#extSection', frm).show();
            $('#othSection', frm).hide();
            $('#extSection .extSection', frm)
                .attr('data-req', 'true')
                .attr('data-val', 'true');

            $('#othSection .othSection', frm)
                .removeAttr('data-req')
                .removeAttr('data-val');
            $("#OfficeId", frm).removeAttr("disabled")
            $("#OfficeId", frm).val()
            $("#OfficeId", frm).trigger("chosen:updated")
        }

        if (isTu && transferId == 1) {
            let currentOffice = employeeEvent.data[0].OfficeId;
            $("#OfficeId", frm).val(currentOffice).trigger("chosen:updated")
        }
    },

    employeeRetirement: function (r) {
        let _confirmRetirement = $.confirm({
            closeIcon: true,
            type: 'orange',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: localizer('Employee Retirement'),
            content: function () {
                let html =
                    `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-employeeRetirement">
                                    <input type="hidden" name="EmployeeId" value="${$('#Id').val()}">
                                    <input type="hidden" id="EventId" name="EventId">                                    
                                    <input type="hidden" id="OfficeId" name="OfficeId">                                    
                                    <input type="hidden" id="DepartmentId" name="DepartmentId">                                    
                                    <input type="hidden" id="ServiceTypeId" name="ServiceTypeId">                                    
                                    <input type="hidden" id="LevelId" name="LevelId">                                    
                                    <input type="hidden" id="DesignationId" name="DesignationId">                                    
                                    <div class="form-group">
                                        <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Retirement Miti")}" id="DecisionDate" name="DecisionDate" type="text" data-req="true" data-disable-after="${employeeEvent.dates.disableAfter}" data-disable-before="${employeeEvent.dates.disableBefore}">
                                    </div>
                                    <div class="form-group">
                                        <input class="form-control form-control-sm" data-label="${localizer("Remarks")}" id="Remarks" name="Remarks" type="text">
                                    </div>
                                     <div class="form-group form-footer float-right">
                                        <button type="submit" class="btn btn-sm btn-orange text-white" data-style="expand-left">${localizer("Save")}</button>
                                        <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm btn-light">${localizer("Close")}</button>
                                    </div>
                                </form>
                            </div>
                        </div>`;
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
                showLoader();
                let frm = _confirmRetirement.$content.find('.form-employeeRetirement');
                common.validateForm(frm);

                common.populateData(frm, employeeEvent.data[0], true);
                $('#EventId', frm).val(r);
                $('#Remarks', frm).val('');
                $('#DecisionDate', frm).val('');
            },
            onContentReady: function () {
                let frm = _confirmRetirement.$content.find('.form-employeeRetirement');
                hideLoader();
                frm.submitForm({
                    url: rootPath + 'hrm/employee/postemployeeevent',
                    onSuccess: function (response) {
                        _confirmRetirement.close();
                        employeeEvent.getEvent();
                        employeeEvent.get(function () {
                            employeeEvent.print();
                        });
                    }
                });
            }
        });
    },
    employeeSuspended: function (s) {
        let _confirmSuspended = $.confirm({
            closeIcon: true,
            type: 'red',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: localizer('Employee Suspended'),
            content: function () {
                let html =
                    `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-employeeSuspended">
                                    <input type="hidden" name="EmployeeId" value="${$('#Id').val()}">
                                    <input type="hidden" id="EventId" name="EventId">                                    
                                    <input type="hidden" id="OfficeId" name="OfficeId">                                    
                                    <input type="hidden" id="DepartmentId" name="DepartmentId">                                    
                                    <input type="hidden" id="ServiceTypeId" name="ServiceTypeId">                                    
                                    <input type="hidden" id="LevelId" name="LevelId">                                    
                                    <input type="hidden" id="DesignationId" name="DesignationId">                                    
                                    <div class="form-group">
                                        <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Suspended Miti")}" id="DecisionDate" name="DecisionDate" type="text" data-req="true" data-disable-after="${employeeEvent.dates.disableAfter}" data-disable-before="${employeeEvent.dates.disableBefore}">
                                    </div>
                                    <div class="form-group">
                                        <input class="form-control form-control-sm" data-label="${localizer("Remarks")}" id="Remarks" name="Remarks" type="text">
                                    </div>
                                     <div class="form-group form-footer float-right">
                                        <button type="submit" class="btn btn-sm btn-red text-white" data-style="expand-left">${localizer("Save")}</button>
                                        <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm btn-light">${localizer("Close")}</button>
                                    </div>
                                </form>
                            </div>
                        </div>`;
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
                showLoader();
                let frm = _confirmSuspended.$content.find('.form-employeeSuspended');
                common.validateForm(frm);

                common.populateData(frm, employeeEvent.data[0], true);
                $("#EventId", frm).val(s)
                $('#Remarks', frm).val('');
                $('#DecisionDate', frm).val('');
            },
            onContentReady: function () {
                let frm = _confirmSuspended.$content.find('.form-employeeSuspended');
                hideLoader();
                frm.submitForm({
                    url: rootPath + 'hrm/employee/postemployeeevent',
                    onSuccess: function (response) {
                        _confirmSuspended.close();
                        employeeEvent.getEvent();
                        employeeEvent.get(function () {
                            employeeEvent.print();
                        });
                    }
                });
            }
        });
    },
    employeeReEnrollment: function (re) {
        let _confirmReEnrollment = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: localizer('Employee ReEnrollment'),
            content: function () {
                let html =
                    `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-employeeReEnrollment">
                                    <input type="hidden" id="EmployeeId" name="EmployeeId" value="${$('#Id').val()}">
                                    <input type="hidden" id="EventId" name="EventId">
                                    <input type="hidden" id="OfficeId" name="OfficeId">
                                    <input type="hidden" id="DepartmentId" name="DepartmentId">
                                    <input type="hidden" id="ServiceTypeId" name="ServiceTypeId">
                                    <input type="hidden" id="LevelId" name="LevelId">
                                    <input type="hidden" id="DesignationId" name="DesignationId">
                                    <div class="form-group">
                                        <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Re-Enrollment Miti")}" id="DecisionDate" name="DecisionDate" type="text" data-req="true" data-disable-after="${employeeEvent.dates.disableAfter}" data-disable-before="${employeeEvent.dates.disableBefore}">
                                    </div>
                                    <div class="form-group">
                                        <input class="form-control form-control-sm" data-label="${localizer("Remarks")}" id="Remarks" name="Remarks" type="text">
                                    </div>
                                     <div class="form-group form-footer float-right">
                                        <button type="submit" class="btn btn-sm btn-purple text-white" data-style="expand-left">${localizer("Save")}</button>
                                        <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm btn-light">${localizer("Close")}</button>
                                    </div>
                                </form>
                            </div>
                        </div>`;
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
                showLoader();
                let frm = _confirmReEnrollment.$content.find('.form-employeeReEnrollment');
                common.validateForm(frm);
                common.populateData(frm, employeeEvent.data[0], true);
                $("#EventId", frm).val(re)
                $('#Remarks', frm).val('');
                $('#DecisionDate', frm).val('');
            },
            onContentReady: function () {
                let frm = _confirmReEnrollment.$content.find('.form-employeeReEnrollment');
                hideLoader();
                frm.submitForm({
                    url: rootPath + 'hrm/employee/postemployeeevent',
                    onSuccess: function (response) {
                        _confirmReEnrollment.close();
                        employeeEvent.getEvent();
                        employeeEvent.get(function () {
                            employeeEvent.print();
                        });
                    }
                });
            }
        });
    },
    employeeDismissed: function (d) {
        let _confirmDismissed = $.confirm({
            closeIcon: true,
            type: 'red',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: localizer('Employee Dismissed'),
            content: function () {
                let html =
                    `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-employeeDismissed">
                                    <input type="hidden" name="EmployeeId" value="${$('#Id').val()}">
                                    <input type="hidden" id="EventId" name="EventId">                                    
                                    <input type="hidden" id="OfficeId" name="OfficeId">                                    
                                    <input type="hidden" id="DepartmentId" name="DepartmentId">                                    
                                    <input type="hidden" id="ServiceTypeId" name="ServiceTypeId">                                    
                                    <input type="hidden" id="LevelId" name="LevelId">                                    
                                    <input type="hidden" id="DesignationId" name="DesignationId">                                    
                                    <div class="form-group">
                                        <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Dismissed Miti")}" id="DecisionDate" name="DecisionDate" type="text" data-req="true" data-disable-after="${employeeEvent.dates.disableAfter}" data-disable-before="${employeeEvent.dates.disableBefore}">
                                    </div>
                                    <div class="form-group">
                                        <input class="form-control form-control-sm" data-label="${localizer("Remarks")}" id="Remarks" name="Remarks" type="text">
                                    </div>
                                     <div class="form-group form-footer float-right">
                                        <button type="submit" class="btn btn-sm btn-red text-white" data-style="expand-left">${localizer("Save")}</button>
                                        <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm btn-light">${localizer("Close")}</button>
                                    </div>
                                </form>
                            </div>
                        </div>`;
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
                showLoader();
                let frm = _confirmDismissed.$content.find('.form-employeeDismissed');
                common.validateForm(frm);

                common.populateData(frm, employeeEvent.data[0], true);
                $('#EventId', frm).val(d);
                $('#Remarks', frm).val('');
                $('#DecisionDate', frm).val('');
            },
            onContentReady: function () {
                let frm = _confirmDismissed.$content.find('.form-employeeDismissed');
                hideLoader();
                frm.submitForm({
                    url: rootPath + 'hrm/employee/postemployeeevent',
                    onSuccess: function (response) {
                        _confirmDismissed.close();
                        employeeEvent.getEvent();
                        employeeEvent.get(function () {
                            employeeEvent.print();
                        });
                    }
                });
            }
        })
    },
    employeeExternalOffice: function (eo, data) {
        let _confirmExternalOffice = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: localizer('Employee External Office'),
            content: function () {
                let html = `
                    <div class="row col-md-12">
                        <div class="col-md-12">
                            <form class="form-employeeExternalOffice">
                                <input type="hidden" name="Id" />
                                <input type="hidden" name="EmployeeId" value="${$('#Id').val()}">
                                <input type="hidden" id="EventId" name="EventId" value="${eo}">
                                <div class="form-group">
                                    <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Decision Miti")}" id="DecisionDate" name="DecisionDate" type="text" data-req="true" >
                                </div>
                                <div class="form-group">
                                    <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Service Miti")}" id="ServiceDate" name="ServiceDate" type="text" data-req="true">
                                </div>
                                <div class="form-group">
                                    <input class="form-control form-control-sm extSection" data-label="${localizer("Office Name")}" id="Office" name="Office" type="text" data-req="true">
                                </div>
                                <div class="form-group">
                                    <input class="form-control form-control-sm extSection" data-label="${localizer("Department Name")}" id="Department" name="Department" type="text" data-req="true">
                                </div>
                                <div class="form-group">
                                    <input class="form-control form-control-sm extSection" data-label="${localizer("Service Type Name")}" id="ServiceType" name="ServiceType" type="text" data-req="true">
                                </div>
                                <div class="form-group">
                                    <input class="form-control form-control-sm extSection" data-label="${localizer("Level Name")}" id="Level" name="Level" type="text" data-req="true">
                                </div>
                                <div class="form-group">
                                    <input class="form-control form-control-sm extSection" data-label="${localizer("Designation Name")}" id="Designation" name="Designation" type="text" data-req="true">
                                </div>
                                <div class="form-group">
                                    <input class="form-control form-control-sm" data-label="${localizer("Remarks")}" id="Remarks" name="Remarks" type="text">
                                </div>
                                <div class="form-group form-footer float-right">
                                    <button type="submit" class="btn btn-sm btn-primary" data-style="expand-left">${localizer("Save")}</button>
                                    <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm btn-light">${localizer("Close")}</button>
                                </div>
                            </form>
                        </div>
                    </div>
                `;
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
                showLoader();
                let frm = _confirmExternalOffice.$content.find('.form-employeeExternalOffice');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });

                $("#DecisionDate").on("change", function () {
                    employeeEvent.onDateChange();
                });

            },
            onContentReady: function () {
                let frm = _confirmExternalOffice.$content.find('.form-employeeExternalOffice');
                hideLoader();
                //if (data) {
                //    setTimeout(function () {
                //        common.populateData(frm, data);
                //        frm.find('.extSection').prop('readonly', true);
                //    }, 100);
                //}
                frm.submitForm({
                    url: rootPath + 'hrm/employee/postemployeeevent',
                    onSuccess: function (response) {
                        _confirmExternalOffice.close();
                        employeeEvent.getEvent();
                        employeeEvent.get(function () {
                            employeeEvent.print();
                        });
                    }
                });
            }
        });
    },
    employeeDeactivated: function (d) {
        let _confirmDeactivated = $.confirm({
            closeIcon: true,
            type: 'red',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: localizer('Employee Deactivated'),
            content: function () {
                let html = `
                    <div class="row col-md-12">
                         <div class="col-md-12">
                            <form class="form-employeeDeactivated">
                                <input type="hidden" name="EmployeeId" value="${$('#Id').val()}">
                                <input type="hidden" id="EventId" name="EventId">
                                <input type="hidden" id="OfficeId" name="OfficeId">
                                <input type="hidden" id="DepartmentId" name="DepartmentId">
                                <input type="hidden" id="ServiceTypeId" name="ServiceTypeId">
                                <input type="hidden" id="LevelId" name="LevelId">
                                <input type="hidden" id="DesignationId" name="DesignationId">
                                <div class="form-group">
                                    <span style="color:red;"><b><p>*${localizer('If you deactivate the employee nothing can be allow to do afterwards')}  !!</p></b></span>
                                </div>
                                <div class="form-group">
                                    <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Suspended Miti")}" id="DecisionDate" name="DecisionDate" type="text" data-req="true" data-disable-after="${employeeEvent.dates.disableAfter}" data-disable-before="${employeeEvent.dates.disableBefore}">
                                </div>
                                <div class="form-group">
                                    <input type="text" id="remarks" data-label="${localizer("Reason")}" class="form-control" data-req="true" />
                                </div>
                                <div class="form-group form-footer float-right">
                                    <button type="submit" class="btn btn-sm btn-primary" data-style="expand-left">${localizer("Save")}</button>
                                    <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm btn-light">${localizer("Close")}</button>
                                </div>
                            </form>
                        </div>
                    </div>
                    `;
                return html
            },
            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },
            onOpenBefore: function () {
                showLoader();
                let frm = _confirmDeactivated.$content.find('.form-employeeDeactivated');
                common.validateForm(frm);

                common.populateData(frm, employeeEvent.data[0], true);
                $('#EventId', frm).val(d);
                $('#Remarks', frm).val('');
                $('#DecisionDate', frm).val('');
            },
            onContentReady: function () {
                let frm = _confirmDeactivated.$content.find('.form-employeeDeactivated');
                hideLoader();
                frm.submitForm({
                    url: rootPath + 'hrm/employee/postemployeeevent',
                    onSuccess: function (response) {
                        _confirmDeactivated.close();
                        employeeEvent.getEvent();
                        employeeEvent.get(function () {
                            employeeEvent.print();
                        });
                    }
                });
            }
        });
    },
    employeeResigned: function (d) {
        let _confirmResigned = $.confirm({
            closeIcon: true,
            type: 'red',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: localizer('Employee Resigned'),
            content: function () {
                let html = `
                    <div class="row col-md-12">
                         <div class="col-md-12">
                            <form class="form-employeeResigned">
                                <input type="hidden" name="EmployeeId" value="${$('#Id').val()}">
                                <input type="hidden" id="EventId" name="EventId">
                                <input type="hidden" id="OfficeId" name="OfficeId">
                                <input type="hidden" id="DepartmentId" name="DepartmentId">
                                <input type="hidden" id="ServiceTypeId" name="ServiceTypeId">
                                <input type="hidden" id="LevelId" name="LevelId">
                                <input type="hidden" id="DesignationId" name="DesignationId">
                                <div class="form-group">
                                    <span style="color:red;"><b><p>*${localizer('If you resign the employee nothing can be allow to do afterwards')}  !!</p></b></span>
                                </div>
                                <div class="form-group">
                                    <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Resigned Miti")}" id="DecisionDate" name="DecisionDate" type="text" data-req="true" data-disable-after="${employeeEvent.dates.disableAfter}" data-disable-before="${employeeEvent.dates.disableBefore}">
                                </div>
                                <div class="form-group">
                                    <input type="text" id="remarks" data-label="${localizer("Reason")}" class="form-control" data-req="true" />
                                </div>
                                <div class="form-group form-footer float-right">
                                    <button type="submit" class="btn btn-sm btn-primary" data-style="expand-left">${localizer("Save")}</button>
                                    <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm btn-light">${localizer("Close")}</button>
                                </div>
                            </form>
                        </div>
                    </div>
                    `;
                return html
            },
            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },
            onOpenBefore: function () {
                showLoader();
                let frm = _confirmResigned.$content.find('.form-employeeResigned');
                common.validateForm(frm);

                common.populateData(frm, employeeEvent.data[0], true);
                $('#EventId', frm).val(d);
                $('#Remarks', frm).val('');
                $('#DecisionDate', frm).val('');
            },
            onContentReady: function () {
                let frm = _confirmResigned.$content.find('.form-employeeResigned');
                hideLoader();
                frm.submitForm({
                    url: rootPath + 'hrm/employee/postemployeeevent',
                    onSuccess: function (response) {
                        _confirmResigned.close();
                        employeeEvent.getEvent();
                        employeeEvent.get(function () {
                            employeeEvent.print();
                        });
                    }
                });
            }
        });
    },
    employeeContractEnd: function (ce) {
        let _confirmContractEnd = $.confirm({
            closeIcon: true,
            type: 'red',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: localizer('Employee Contract End'),
            content: function () {
                let html = `
                    <div class="row col-md-12">
                         <div class="col-md-12">
                            <form class="form-employeeContractEnd">
                                <input type="hidden" name="EmployeeId" value="${$('#Id').val()}">
                                <input type="hidden" id="EventId" name="EventId">
                                <input type="hidden" id="OfficeId" name="OfficeId">
                                <input type="hidden" id="DepartmentId" name="DepartmentId">
                                <input type="hidden" id="ServiceTypeId" name="ServiceTypeId">
                                <input type="hidden" id="LevelId" name="LevelId">
                                <input type="hidden" id="DesignationId" name="DesignationId">
                                <div class="form-group">
                                    <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Contract End Miti")}" id="DecisionDate" name="DecisionDate" type="text" data-req="true" data-disable-after="${employeeEvent.dates.disableAfter}" data-disable-before="${employeeEvent.dates.disableBefore}">
                                </div>
                                <div class="form-group">
                                    <input type="text" id="remarks" data-label="${localizer("Reason")}" class="form-control" data-req="true" />
                                </div>
                                <div class="form-group form-footer float-right">
                                    <button type="submit" class="btn btn-sm btn-primary" data-style="expand-left">${localizer("Save")}</button>
                                    <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm btn-light">${localizer("Close")}</button>
                                </div>
                            </form>
                        </div>
                    </div>
                    `;
                return html
            },
            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },
            onOpenBefore: function () {
                showLoader();
                let frm = _confirmContractEnd.$content.find('.form-employeeContractEnd');
                common.validateForm(frm);

                common.populateData(frm, employeeEvent.data[0], true);
                $('#EventId', frm).val(ce);
                $('#Remarks', frm).val('');
                $('#DecisionDate', frm).val('');
            },
            onContentReady: function () {
                let frm = _confirmContractEnd.$content.find('.form-employeeContractEnd');
                hideLoader();
                frm.submitForm({
                    url: rootPath + 'hrm/employee/postemployeeevent',
                    onSuccess: function (response) {
                        _confirmContractEnd.close();
                        employeeEvent.getEvent();
                        employeeEvent.get(function () {
                            employeeEvent.print();
                        });
                    }
                });
            }
        });
    },
    employeeReContract: function (rc) {
        let _confirmReContract = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: localizer('Employee ReContract'),
            content: function () {
                let html = `
                    <div class="row col-md-12">
                         <div class="col-md-12">
                            <form class="form-employeeReContract">
                                <input type="hidden" name="EmployeeId" value="${$('#Id').val()}">
                                <input type="hidden" id="EventId" name="EventId">
                                <input type="hidden" id="OfficeId" name="OfficeId">
                                <input type="hidden" id="DepartmentId" name="DepartmentId">
                                <input type="hidden" id="ServiceTypeId" name="ServiceTypeId">
                                <input type="hidden" id="LevelId" name="LevelId">
                                <input type="hidden" id="DesignationId" name="DesignationId">
                                <div class="form-group">
                                    <input class="mask-np-date form-control form-control-sm" data-label="${localizer("ReContract Miti")}" id="DecisionDate" name="DecisionDate" type="text" data-req="true" data-disable-after="${employeeEvent.dates.disableAfter}" data-disable-before="${employeeEvent.dates.disableBefore}">
                                </div>
                                <div class="form-group">
                                    <input type="text" id="remarks" data-label="${localizer("Reason")}" class="form-control" data-req="true" />
                                </div>
                                <div class="form-group form-footer float-right">
                                    <button type="submit" class="btn btn-sm btn-purple text-white" data-style="expand-left">${localizer("Save")}</button>
                                    <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm btn-light">${localizer("Close")}</button>
                                </div>
                            </form>
                        </div>
                    </div>
                    `;
                return html
            },
            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },
            onOpenBefore: function () {
                showLoader();
                let frm = _confirmReContract.$content.find('.form-employeeReContract');
                common.validateForm(frm);

                common.populateData(frm, employeeEvent.data[0], true);
                $('#EventId', frm).val(rc);
                $('#Remarks', frm).val('');
                $('#DecisionDate', frm).val('');
            },
            onContentReady: function () {
                let frm = _confirmReContract.$content.find('.form-employeeReContract');
                hideLoader();
                frm.submitForm({
                    url: rootPath + 'hrm/employee/postemployeeevent',
                    onSuccess: function (response) {
                        _confirmReContract.close();
                        employeeEvent.getEvent();
                        employeeEvent.get(function () {
                            employeeEvent.print();
                        });
                    }
                });
            }
        });
    },
    employeeReActivated: function () {
        let _confirmReActivated = $.confirm({
            closeIcon: true,
            type: 'red',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: localizer('Employee Reactivated'),
            content: function () {
                let html = `
                    <div class="row col-md-12">
                         <div class="col-md-12">
                            <form class="form-employeeReactivated">
                                <input type="hidden" name="EmployeeId" value="${$('#Id').val()}">
                                <div class="form-group">
                                    <span style="color:red;"><b><p>*${localizer('Are you sure you want to reactivate this employee')}  !!</p></b></span>
                                </div>
                                <div class="form-group form-footer float-right">
                                    <button type="submit" class="btn btn-sm btn-primary" data-style="expand-left">${localizer("Save")}</button>
                                    <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm btn-light">${localizer("Close")}</button>
                                </div>
                            </form>
                        </div>
                    </div>
                    `;
                return html
            },
            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },
            onOpenBefore: function () {
                showLoader();
                let frm = _confirmReActivated.$content.find('.form-employeeReactivated');
                common.validateForm(frm);
            },
            onContentReady: function () {
                let frm = _confirmReActivated.$content.find('.form-employeeReactivated');
                hideLoader();
                frm.submitForm({
                    url: rootPath + 'hrm/employee/postemployeereactivate',
                    onSuccess: function (response) {
                        _confirmReActivated.close();
                        employeeEvent.getEvent();
                        employeeEvent.get(function () {
                            employeeEvent.print();
                        });
                    }
                });
            }
        });
    },
    loadDropDown: function (onSuccess, frm, lData) {
        designation.get(function (dgdata) {
            department.get(function (response) {
                $('#DepartmentId', frm).loadTreeList({
                    source: response
                });
                serviceType.get(function (response) {
                    $('#ServiceTypeId', frm).loadList({
                        source: response[0].ServiceTypeDetail,
                        selectedValue: employeeOffice.data.ServiceTypeId
                    });
                    level.get(function (response) {
                        $('#LevelId', frm).loadList({
                            source: response,
                            selectedValue: employeeOffice.data.LevelId
                        });
                        $('#LevelId', frm).unbind("change").on('change', function () {
                            let levelId = $('#LevelId', frm).val();
                            $('#DesignationId', frm).loadList({
                                source: (dgdata[0].DesignationDetail || []).filter(x => x.LevelId === parseInt(levelId)),
                                selectedValue: employeeOffice.data.DesignationId
                            });
                        });
                        //onSuccess();
                        if (common.isFunction(onSuccess)) {
                            onSuccess();
                        }
                    });
                });
            });
        });
    },

    edit: function (ctx) {
        let data = common.find(employeeEvent.data, ctx.Id);
        employeeEvent.gridEdit(data.EventId, data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/employee/deleteemployeeevent/' + $(ctx).attr('data-id'), $(ctx).attr('data-name'),
            function () {
                employeeEvent.getEvent();
                employeeEvent.get(function () {
                    employeeEvent.print();
                });
            });
    },

    onDateChange: function () {
        var decisionDate = $("#DecisionDate").val();
        var serviceDate = $("#ServiceDate").val();
        if (serviceDate === "") {
            $("#ServiceDate").val(decisionDate);
        }
        var datefrom = decisionDate.split("-");
        //employeeEvent.disableBefore = datefrom[0].trim() + '-' + datefrom[1].trim() + '-' + datefrom[2].trim();
        //$("#ServiceDate").attr('data-disable-before', employeeEvent.disableBefore);
        employeeEvent.dates.disableBefore = datefrom[0].trim() + '-' + datefrom[1].trim() + '-' + datefrom[2].trim();
        $("#ServiceDate").attr('data-disable-before', employeeEvent.dates.disableBefore);
        common.initNpDateMask();
    }
}

$(document).ready(function () {
    employeeEvent.init();
    globalSetting.get()
});