var office = {
    data: [],
    grid: null,
    mopApp: false,
    drApp: false,

    init: function () {
        $(document).on('click', '[data-nav="office"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="office"]');
            common.setTitle(localizer("Office"));
            office.layout();
            office.get(office.print);

        });
    },

    layout: function () {
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="office-list"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },

    //get: function (onSuccess) {
    //    $.ajax({
    //        url: rootPath + 'hrm/setup/getoffice',
    //        method: "post",
    //        success: function (response) {
    //            common.parseResponse(response, function (response) {
    //                office.data = response.OfficeDetail;
    //                office.mopApp = response.Permission[0].MOPApp
    //                office.drApp = response.Permission[0].DRApp
    //                if (common.isFunction(onSuccess)) {
    //                    onSuccess(response);
    //                }
    //            });
    //        }
    //    });
    //},
    get: function (onSuccess, fromMiti, toMiti, yearVal, monthVal) {
        $.post(rootPath + 'hrm/setup/getoffice', { FromMiti: fromMiti, ToMiti: toMiti, Year: yearVal, Month: monthVal }, function (response) {
            common.parseResponse(response, function (response) {
                office.data = response.OfficeDetail;
                office.mopApp = response.Permission[0].MOPApp
                office.drApp = response.Permission[0].DRApp
                if (common.isFunction(onSuccess)) {
                    onSuccess(response);
                }
            });
        });
    },

    getall: function (onSuccess) {
        $.post(rootPath + 'hrm/setup/getalloffice', function (response) {
            common.parseResponse(response, function (response) {
                if (common.isFunction(onSuccess)) {
                    onSuccess(response.OfficeDetail);
                }
            });
        });
    },

    getaccprovince: function (onSuccess, pId) {
        $.post(rootPath + 'hrm/setup/getofficeaccprovince', { pId: pId }, function (response) {
            common.parseResponse(response, function (response) {
                if (common.isFunction(onSuccess)) {
                    onSuccess(response);
                }
            });
        });
    },

    getDROffice: function (onSuccess) {
        $.post(rootPath + 'hrm/setup/getdutyrosteroffice', function (response) {
            common.parseResponse(response, function (response) {
                if (common.isFunction(onSuccess)) {
                    onSuccess(response);
                }
            });
        })
    },

    print: function () {
        office.grid = $('[data-list="office-list"]').dxDataGrid({
            dataSource: office.data,
            allowColumnReordering: true,
            allowColumnResizing: true,
            columnAutoWidth: true,
            groupPanel: {
                visible: true
            },
            scrolling: {
                mode: 'native'
            },
            columnChooser: {
                enabled: true,
                mode: "select"
            },
            searchPanel: {
                visible: true,
                width: 300,
                placeholder: localizer("Office Search...."),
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
                storageKey: "office-list"
            },
            showRowLines: true,
            showBorders: true,
            columns: [{
                dataField: 'Name',
                caption: localizer('Name'),
                allowGrouping: false,
                cellTemplate: function (cellInfo, options) {
                    $("<a />").attr("href", "javascript:void(0)").append(options.data.Name).on("click", function () {
                        office.edit(options.data);
                    }).appendTo(cellInfo);
                }
            },
            {
                dataField: 'Alias',
                caption: localizer('Alias'),
                allowGrouping: false,
                visible: false
            },
            {
                dataField: 'Code',
                caption: localizer('Code'),
                allowGrouping: false
            },
            {
                dataField: 'Address',
                caption: localizer('Address'),
                allowGrouping: false
            },
            {
                dataField: 'Province',
                caption: localizer('Province'),
                allowGrouping: true
            },
            {
                dataField: 'District',
                caption: localizer('District'),
                allowGrouping: true
            },
            {
                dataField: 'LocalBody',
                caption: localizer('Local Body'),
                allowGrouping: true
            },
            {
                dataField: 'Title',
                caption: localizer('Title'),
                allowGrouping: false
            },
            {
                dataField: 'Subtitle1',
                caption: localizer('Subtitle1'),
                allowGrouping: false
            },
            {
                dataField: 'Subtitle2',
                caption: localizer('Subtitle2'),
                allowGrouping: false
            },
            {
                dataField: 'Subtitle3',
                caption: localizer('Subtitle3'),
                allowGrouping: false,
                visible: false
            },
            {
                dataField: 'Phone',
                caption: localizer('Phone'),
                allowGrouping: false,
                visible: false
            },
            {
                dataField: 'Website',
                caption: localizer('Website'),
                allowgrouping: false,
                visible: false
            },
            {
                dataField: 'Email',
                caption: localizer('Email'),
                allowGrouping: false,
                visible: false
            },
            {
                dataField: 'Id',
                caption: localizer('Action'),
                alignment: 'center',
                allowFiltering: false,
                allowGrouping: false,
                allowSorting: false,
                width: 'auto',
                cellTemplate: function (cellInfo, options) {
                    $("<a />")
                        .attr("href", "javascript:void(0)")
                        .attr("title", "link departments to this office")
                        .append('<i class="nav-icon fas fa-link font-weight-bold mr-2"></i>').on("click", function () {
                            office.linkDepartment(options.data);
                        }).appendTo(cellInfo);
                    $("<a />")
                        .attr("href", "javascript:void(0)")
                        .attr("title", "delete this office")
                        .append('<i class="nav-icon fas fa-times font-weight-bold"></i>').on("click", function () {
                            office.delete(options.data);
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
                            office.create();
                        }
                    }
                },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem('office-list');
                            office.print();
                        }
                    }
                );
            },
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizes: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Office') + ")",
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
            columnClass: 'col-md-7',
            title: data ? localizer("Edit Office") : localizer("Create Office"),
            content: function () {
                let html = ``;
                {
                    html =
                        `    <div class="row col-md-12">
                                <div class="col-md-12">
                                    <form class="form-office">
                                        <input type="hidden" name="Id" id="Id" data-val="true">
                                        <div class="form-group">
                                            <input type="text" data-label="${localizer("Name")}" data-req="true" class="form-control" id="Name" />
                                        </div>
                                        <div class="form-group">
                                            <label class="checkbox checkbox-success mt-4 mb-4">
                                                <input type="checkbox" id="IsASubOffice" name="IsASubOffice" value="true" />
                                                <span>${localizer("Is a Sub Office?")}</span><span class="checkmark"></span>
                                            </label>
                                        </div>
                                        <div class="form-group" id="ParentOfficeContainer">
                                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Parent Office")}" id="ParentOfficeId" name="ParentOfficeId">
                                                <option value="">${localizer("-- Select parent office first --")}</option>    
                                            </select>
                                        </div>
                                        <div class="form-group">
                                            <input type="text" data-label="${localizer("Alias")}" data-req="true" class="form-control" id="Alias" />
                                        </div>
                                        <div class="form-group">
                                            <input type="text" data-label="${localizer("Title")}" data-req="true" class="form-control" id="Title" />
                                        </div>
                                        <div class="form-group">
                                            <input type="text" data-label="${localizer("Subtitle1")}" class="form-control" id="Subtitle1" />
                                        </div>
                                        <div class="form-group">
                                            <input type="text" data-label="${localizer("Subtitle2")}" class="form-control" id="Subtitle2" />
                                        </div>
                                        <div class="form-group">
                                            <input type="text" data-label="${localizer("Subtitle3")}" class="form-control" id="Subtitle3" />
                                        </div>
                                        <div class="form-group">
                                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Province")}" id="ProvinceId" name="ProvinceId" data-req="true"></select>
                                        </div>
                                        <div class="form-group">
                                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("District")}" id="DistrictId" name="DistrictId" data-req="true">
                                                <option value="">${localizer("-- Select Province first --")}</option>    
                                            </select>
                                        </div>
                                        <div class="form-group">
                                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Local Body")}" id="LocalBodyId" name="LocalBodyId" data-req="true">
                                                <option value="">${localizer("-- Select District first --")}</option>    
                                            </select>
                                        </div>
                                        <div class="form-group">
                                            <input type="text" data-label="${localizer("Address")}" data-req="true" class="form-control" id="Address" />
                                        </div>
                                        <div class="form-group">
                                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office Shift")}" id="Shift" name="Shift" multiple="multiple" data-req="true"></select>
                                        </div>
                                        <div class="form-group">
                                            <input type="text" data-label="${localizer("Phone No.")}" class="form-control"  id="PhoneNo" name="Phone">
                                        </div>
                                        <div class="form-group">
                                            <input type="text" data-label="${localizer("Website")}" class="form-control" id="Website" />
                                        </div>
                                        <div class="form-group">
                                            <input  type="email" data-label="${localizer("Email Address")}" class="form-control"  id="EmailAddress" name="Email" >
                                        </div>
                                        <div class="form-group">
                                            <input type="text" data-label="${localizer("Code")}" class="form-control" id="Code" />
                                        </div>

                                        <div class="form-group">
                                            <div class="row">
                                                <div class="col-md-4">
                                                    <input class="form-control form-control-sm"
                                                           data-label="${localizer("Max OT Hours In Normal Day")}"
                                                           id="MaxOTHoursInNormalday"
                                                           name="MaxOTHoursInNormalday"
                                                           type="number" step="0.01" min="0">
                                                </div>

                                                <div class="col-md-4">
                                                    <input class="form-control form-control-sm"
                                                           data-label="${localizer("Max OT Hours In Holiday")}"
                                                           id="MaxOTHoursInHoliday"
                                                           name="MaxOTHoursInHoliday"
                                                           type="number" step="0.01" min="0">
                                                </div>

                                                <div class="col-md-4">
                                                    <input class="form-control form-control-sm"
                                                           data-label="${localizer("Min Extra Hour For OT")}"
                                                           id="MinExtraHourForOT"
                                                           name="MinExtraHourForOT"
                                                           type="number" step="0.01" min="0">
                                                </div>
                                            </div>
                                        </div>

                                        `;
                    if (office.mopApp) {
                        html += `
                                        <div class="form-group">
                                            <label class="checkbox checkbox-success mt-4 mb-4">
                                                <input type="checkbox" name="IsEmployeeMultiPunchAllow" value="true" />
                                                <span>${localizer("Employee allow multi office punch")}</span><span class="checkmark"></span>
                                            </label>
                                        </div>
                                `;
                    }
                    if (office.drApp) {
                        html += `
                                        <div class="form-group">
                                            <label class="checkbox checkbox-success mt-4 mb-4">
                                                <input type="checkbox" name="IsEmployeeDutyRosterAllow" value="true" />
                                                <span>${localizer("Employee allow duty roster")}</span><span class="checkmark"></span>
                                            </label>
                                        </div>
                                `;
                    }
                    html += `
                                        <div class="form-group">
                                            <input type="number" data-label="${localizer("Display Order")}" data-req="true" class="form-control" id="DisplayOrder" />
                                        </div>
                                        <div class="form-group">
                                            <input type="text" data-label="${localizer("Recommender Name :")}" class="form-control" id="RptRecommender" />
                                        </div>
                                        <div class="form-group">
                                            <input type="text" data-label="${localizer("Recommender")} ${localizer("Designation")}" class="form-control" id="RptRecommenderPost" />
                                        </div>
                                        <div class="form-group">
                                            <input type="text" data-label="${localizer("Authenticator Name :")}" class="form-control" id="RptApprover" />
                                        </div>
                                        <div class="form-group">
                                            <input type="text" data-label="${localizer("Authenticator")} ${localizer("Designation")}" class="form-control" id="RptApproverPost" />
                                        </div>
                                        <div class="form-group form-footer  float-right">
                                            <button type="submit" class="btn btn-primary btn-sm" data-style="expand-left">${localizer("Save")}</button>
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
                let frm = _confirm.$content.find('.form-office');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });

                //Calculating max display number and add one
                var DNo = {
                    DisplayOrder: office.data != null && office.data.length > 0 ? Enumerable.from(office.data).max("$.DisplayOrder") + 1 : 1
                }
                _confirm.$content.find('#DisplayOrder').val(DNo.DisplayOrder);

                //Shift
                shift.get(function (response) {
                    _confirm.$content.find('#Shift').loadList({
                        source: response,
                        optionalLabel: false,
                        afterLoad: function () {
                            response.splice(0, 1);
                        }
                    });
                });

                //get province, district, local body
                commonCall.getProvince(function (response) {
                    $('#ProvinceId').loadList({
                        source: response,
                        textField: "NameNp",
                        selectedValue: data ? data.ProvinceId : null
                    });
                    $('#ProvinceId').trigger('change');
                });

                $('#ProvinceId').on('change', function () {
                    var provinceId = $('#ProvinceId').val();
                    commonCall.getDistrict(function (dsData) {
                        $('#DistrictId').loadList({
                            source: (dsData || []).filter(x => x.ProvinceId === parseInt(provinceId)),
                            textField: "NameNp",
                            selectedValue: data ? data.DistrictId : null
                        });
                        $('#DistrictId').trigger('change');
                    });
                });

                $('#DistrictId').on('change', function () {
                    var districtId = $('#DistrictId').val();
                    commonCall.getLocalBody(function (lbData) {
                        $('#LocalBodyId').loadList({
                            source: (lbData || []).filter(x => x.DistrictId === parseInt(districtId)),
                            textField: "NameNp",
                            selectedValue: data ? data.LocalBodyId : null
                        });
                    });
                });

                commonCall.getOffice(function (response) {
                    $('#ParentOfficeId').loadList({
                        source: response,
                        textField: "Name",
                        selectedValue: null
                    });

                    //var html = "<option>---Please Select Parent Office---</option>"
                    //for (var ofc of response) {
                    //    html += `<option value="${ofc.Id}">${ofc.Name}</option>`
                    //}

                    //$('#ParentOfficeId').html(html);
                    //$('#ParentOfficeId').trigger('chosen:updated');
                    setTimeout(() => $("#ParentOfficeContainer").hide(), 1000)
                });

                //$('#ProvinceId').trigger('change');
                //$('#DistrictId').trigger('change');
            },

            onContentReady: function () {
                let frm = _confirm.$content.find('.form-office');
                common.validateForm(frm);

                $("#IsASubOffice", frm).on("change", function () {
                    const isChecked = $(this).is(":checked")

                    if (isChecked) {
                        $("#ParentOfficeContainer", frm).show();
                        $("#ParentOfficeId", frm).attr("data-req", "true")
                    }
                    else {
                        $("#ParentOfficeContainer", frm).hide();
                        $("#ParentOfficeId", frm).removeAttr("data-req")
                    }
                })

                $('#Name', frm).focus();
                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);
                        common.populateMultiSelect('#Shift', data ? data.Shift : null);
                        if (data.ParentOffice) {
                            $("#IsASubOffice").attr("checked", "checked")
                            $("#IsASubOffice").trigger("change")
                            setTimeout(()=>$('#ParentOfficeContainer').show(), 1000);
                        }
                        $("#ParentOfficeId").val(data.ParentOffice[0].Id)
                        $('#ParentOfficeId').trigger('chosen:updated');
                        $('#ProvinceId').trigger('chosen:updated');
                        $('#DistrictId').trigger('chosen:updated');
                        $('#LocalBodyId').trigger('chosen:updated');
                    }, 100);
                }
                else {
                    generalSetting.get(function (data) {
                        $('#Title', frm).val(data.GeneralData[0].Title);
                        $('#Subtitle1', frm).val(data.GeneralData[0].SubTitle1);
                        $('#Subtitle2', frm).val(data.GeneralData[0].SubTitle2);
                        $('#Subtitle3', frm).val(data.GeneralData[0].SubTitle3);
                        $('#MaxOTHoursInHoliday', frm).val(data.GeneralData[0].MaxOTHoursInHoliday);
                        $('#MaxOTHoursInNormalday', frm).val(data.GeneralData[0].MaxOTHoursInNormalday);
                        $('#MinExtraHourForOT', frm).val(data.GeneralData[0].MinExtraHourForOT);
                    });
                }
                frm.submitForm({
                    url: rootPath + 'hrm/setup/postoffice',
                    method: 'post',
                    onSuccess: function (response) {
                        common.validateResponse(response);
                        common.parseResponse(response, function (response) {
                            _confirm.close();
                            office.layout();
                            office.get(office.print);
                        });
                    }
                });
            }
        });
    },


    linkDepartment: function (data) {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-7',
            height: 500,
            title: localizer("Link Department"),
            content: function () {
                let html = `
                <div class="row col-md-12" style="min-height: 300px;">
                    <div class="col-md-12">
                        <form class="form-link-depart">
                            <input type="hidden" name="Id" id="Id" data-val="true">
                            <div class="form-group">
                                    <input disabled class="form-control form-control-sm" data-label="${localizer("Office")}" id="office">
                                </div>
                            <div class="form-group">
                                <select class="form-control form-control-sm chosen-select" data-label="${localizer("Department")}" id="Departments" name="Departments" multiple="multiple" data-req="true"></select>
                            </div>
                             <div class="form-group form-footer  float-right">
                                <button type="submit" class="btn btn-primary btn-sm" data-style="expand-left">${localizer("Save")}</button>
                                <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer("Close")}</button>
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
                let frm = _confirm.$content.find('.form-link-depart');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });
                department.getAll(function (response) {
                    _confirm.$content.find('#Departments').loadList({
                        source: response,
                        optionalLabel: false,
                        afterLoad: function () {
                            //response.splice(0, 1);
                            $('#Departments').val(JSON.parse(data.Departments || '[]'));
                            $('#Departments').trigger('chosen:updated');
                        }
                    });
                });
            },

            onContentReady: function () {
                $('#office').val(data.Name);
                $('#Id').val(data.Id);

                let frm = _confirm.$content.find('.form-link-depart');
                common.validateForm(frm);

                frm.submitForm({
                    url: rootPath + 'hrm/setup/postofficedepartlink',
                    method: 'post',
                    onSuccess: function (response) {
                        common.validateResponse(response);
                        common.parseResponse(response, function (response) {
                            _confirm.close();
                            let data = common.find(office.data, $('#Id').val());
                            data['Departments'] = JSON.stringify($('#Departments').val());
                        });
                    }
                });
            }
        });
    },


    edit: function (ctx) {
        let data = common.find(office.data, ctx.Id);
        office.create(data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/setup/deleteoffice/' + ctx.Id, ctx.Name,
            function () {
                office.layout();
                office.get(office.print);
            });
    }

};

$(document).ready(function () {
    office.init();
});