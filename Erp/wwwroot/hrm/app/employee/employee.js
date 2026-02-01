var employee = {
    data: [],
    dataAll: [],
    roleData: [],
    grid: null,

    init: function () {
        $(document).on('click', '[data-nav="employee"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="employee"]');
            common.setTitle(localizer("Employee Information"));
            employee.layout();
            //employee.get(employee.print, 0);
            globalSetting.get(function (data) {
                if (employee.flag) {
                    employee.getGrid(function () {
                        employee.print(data.IsDarbandiApplicable, data.IsHeadDepartmentApplicable, data.IsRamanaApplicable);
                    });
                } else {
                    employee.print(data.IsDarbandiApplicable, data.IsHeadDepartmentApplicable, data.IsRamanaApplicable);
                }

            })
        });
    },

    layout: function () {
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="employee-list"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },

    pageNo: 1,
    flag: true,
    getGrid: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/employee/getemployeegrid?page=' + employee.pageNo,
            success: function (response) {
                common.parseResponse(response, function (response) {
                    //console.log(response);
                    if (!response[0]) {
                        employee.flag = false;
                        employee.pageNo = 1;
                        return;
                    }

                    response.forEach(function (val) {
                        val.ServiceDate = dateMiti.getMiti(val.ServiceDate);
                        if (val.Status === 1) {
                            val.ExportStatus = 'Active';
                        }
                        else {
                            val.ExportStatus = 'InActive';
                        }
                    });

                    if (employee.pageNo > 1) {
                        $.merge(employee.data, response);
                    }
                    else {
                        employee.data = response;
                    }
                    

                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }

                    if (employee.flag) {
                        employee.pageNo++;
                        employee.getGrid(function () {
                            if (employee.grid)
                                employee.grid.refresh();
                        });
                    }
                        
                });
            }
        });
    },

    getDropdown: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/employee/getemployeedropdown',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    };
                });
            }
        })
    },
    //yet to find is it in use or not
    getAccOffice: function (onSuccess, officeId) {
        $.ajax({
            url: rootPath + 'hrm/employee/getemployeedropdownaccoffice',
            data: { officeId: officeId },
            success: function (response) {
                common.parseResponse(response, function (response) {
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                })
            }
        })
    },

    getemployeeaccmultipleoffice: function (onSuccess, officeId) {
        $.ajax({
            url: rootPath + 'hrm/employee/getemployeedropdownaccmultipleoffice',
            traditional: true,
            data: { OfficeId: officeId },
            success: function (response) {
                common.parseResponse(response, function (response) {
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                })
            }
        })
    },

    role: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/employee/getrole',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    employee.roleData = response;
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },

    print: function (dbApp, hdApp, rmApp) {
        employee.grid = $('[data-list="employee-list"]').dxDataGrid({
            dataSource: employee.data,
            allowColumnReordering: true,
            allowColumnResizing: true,
            columnsAutoWidth: true,
            keyExpr: "Id",
            //focusedRowEnabled: true,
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
                placeholder: localizer("Employee Search..."),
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
                storageKey: "employee-list"
            },
            export: {
                enabled: true,
                fileName: new Date().toISOString().slice(0, 10) + ' ' + 'Employee'
            },
            showRowLines: true,
            showBorders: true,
            onRowPrepared: function (info) {
                if (info.rowType === "data") {
                    if (info.data.Status === 2) {
                        info.rowElement.addClass("table-danger");
                    }
                }
            },
            onExporting: function (e) {
                e.component.beginUpdate();
                e.component.columnOption("ExportStatus", "visible", true);
            },
            onExported: function (e) {
                e.component.columnOption("ExportStatus", "visible", false);
                e.component.endUpdate();
            },
            columns: [
                {
                    dataField: 'Office',
                    caption: localizer("Office"),
                    dataType: "string"
                },
                {
                    dataField: "ServiceDate",
                    caption: localizer("Service Miti"),
                    allowGrouping: false,
                    visible: false,
                    dataType: "string"
                },
                {
                    dataField: 'HeadDepartment',
                    caption: localizer("Head Department"),
                    visible: false,
                    showInColumnChooser: hdApp,
                    dataType: "string"
                },
                {
                    dataField: 'Department',
                    caption: localizer("Department"),
                    visible: false,
                    dataType: "string"
                },
                {
                    dataField: 'ServiceType',
                    caption: localizer("Service Type"),
                    visible: (disEI === "Bharatpur" ? true : false),
                    dataType: "string"
                },
                {
                    dataField: 'Level',
                    caption: localizer("Level"),
                    width: 'auto',
                    dataType: "string"
                },
                {
                    dataField: 'Designation',
                    caption: localizer("Designation"),
                    dataType: "string"
                },
                {
                    dataField: "RollNo",
                    caption: localizer("Roll No"),
                    allowGrouping: false,
                    visible: false,
                    dataType: "number"
                },
                {
                    dataField: 'DarbandiService',
                    caption: localizer("Service"),
                    visible: (disEI === "Bharatpur" ? true : false),
                    showInColumnChooser: dbApp,
                    dataType: "string"
                },
                {
                    dataField: 'DarbandiGroup',
                    caption: localizer("Group"),
                    visible: (disEI === "Bharatpur" ? true : false),
                    showInColumnChooser: dbApp,
                    dataType: "string"
                },
                {
                    dataField: 'Name',
                    caption: localizer("Name"),
                    allowGrouping: false,
                    width: 'auto',
                    //fixed: true,
                    //fixedPosition: "left",
                    cellTemplate: function (cellInfo, options) {
                        //$(cellInfo).append(`<i class="fas fa-info-circle right"></i> &nbsp;`);
                        $(cellInfo).append(`<a href="javascript:;" data-id="${options.data.Id}" onclick="employeeBasicInfo.edit(this)" class="text-primary mr-2" >${options.data.Name}
                                            ${options.data.HasAdditionalWork?'*':''}</a>`);
                    },
                    dataType: "string"
                },
                {
                    dataField: 'EmployeeNo',
                    caption: localizer("Employee Device No."),
                    visible: (disEI === "Bharatpur" ? false : true),
                    alignment: 'center',
                    allowGrouping: false,
                    dataType: "number"
                },
                {
                    dataField: 'Gender',
                    caption: localizer("Gender"),
                    width: 'auto',
                    cellTemplate: function (cellInfo, options) {
                        $(cellInfo).append(localizer(options.data.Gender))
                    },
                    headerFilter: {
                        dataSource: [
                            {
                                text: localizer("Male"),
                                value: 'Male'
                            },
                            {
                                text: localizer("Female"),
                                value: 'Female'
                            }
                        ]
                    },
                    dataType: "string"
                },
                {
                    dataField: "MaritalStatus",
                    caption: localizer("Marital Status"),
                    visible: false,
                    cellTemplate: function (cellInfo, options) {
                        $(cellInfo).append(localizer(options.data.MaritalStatus))
                    },
                    headerFilter: {
                        dataSource: [
                            {
                                text: localizer("Single"),
                                value: 'Single'
                            },
                            {
                                text: localizer("Married"),
                                value: 'Married'
                            }
                            ,
                            {
                                text: localizer("Divorced"),
                                value: 'Divorced'
                            }
                        ]
                    },
                    dataType: "string"
                },
                {
                    dataField: "DOB",
                    caption: localizer("Date Of Birth"),
                    allowGrouping: false,
                    visible: false,
                    dataType: "string"
                },
                {
                    dataField: "Religion",
                    caption: localizer("Religion"),
                    visible: false,
                    dataType: "Religion"
                },
                {
                    dataField: "Caste",
                    caption: localizer("Caste"),
                    visible: false,
                    dataType: "string"
                },
                {
                    dataField: 'EmailAddress',
                    caption: localizer("EmailAddress"),
                    allowGrouping: false,
                    dataType: "string"
                },
                {
                    dataField: 'Address',
                    caption: localizer("Address"),
                    allowGrouping: false,
                    visible: false,
                    dataType: "string"
                },
                {
                    dataField: "MobileNo",
                    caption: localizer("Mobile No."),
                    visible: (disEI === "Bharatpur" ? true : false),
                    allowGrouping: false,
                    dataType: "number"
                },
                {
                    dataField: "PISNo",
                    caption: localizer("PIS No."),
                    visible: (disEI === "Bharatpur" ? true : false),
                    allowGrouping: false,
                    dataType: "string"
                },
                {
                    dataField: "EmployeeProvidentNo",
                    caption: localizer("Employee Provident No."),
                    allowGrouping: false,
                    visible: false,
                    dataType: "string"
                },
                {
                    dataField: "CitizenInvestmentTrustNo",
                    caption: localizer("Citizen Investment Trust No."),
                    allowGrouping: false,
                    visible: false,
                    dataType: "string"
                },
                {
                    dataField: "InsuranceNo",
                    caption: localizer("Insurance No."),
                    allowGrouping: false,
                    visible: false,
                    dataType: "string"
                },
                {
                    dataField: "SSFNo",
                    caption: localizer("Social Security Fund No."),
                    allowGrouping: false,
                    visible: false,
                    dataType: "string"
                },
                {
                    dataField: "CitizenshipNo",
                    caption: localizer("Citizenship No."),
                    visible: (disEI === "Bharatpur" ? true : false),
                    allowGrouping: false,
                    dataType: "string"
                },
                {
                    dataField: "PassportNo",
                    caption: localizer("Passport No."),
                    allowGrouping: false,
                    visible: false,
                    dataType: "string"
                },
                {
                    dataField: "BloodGroup",
                    caption: localizer("Blood Group"),
                    allowGrouping: false,
                    visible: false,
                    dataType: "string"
                },
                {
                    dataField: "Remarks",
                    caption: localizer("Remarks"),
                    allowGrouping: false,
                    visible: false,
                    dataType: "string"
                },
                {
                    dataField: "Bank",
                    caption: localizer("Bank"),
                    allowGrouping: false,
                    visible: false,
                    dataType: "string"
                },
                {
                    dataField: "BankAC",
                    caption: localizer("Bank a/c"),
                    allowGrouping: false,
                    visible: false,
                    dataType: "string"
                },
                {
                    visible: sessionStorage.getItem('pis-status-01') != 'true',
                    dataField: 'Status',
                    caption: localizer("Status"),
                    alignment: 'center',
                    allowGrouping: false,
                    allowExporting: false,
                    headerFilter: {
                        dataSource: [
                            {
                                text: localizer("Active"),
                                value: 1
                            },
                            {
                                text: localizer("Inactive"),
                                value: 2
                            }
                        ]
                    },
                    filterValues: [1],
                    cellTemplate: function (cellInfo, options) {
                        if (options.data.Status === 1) {
                            $(cellInfo).append(`<span style = "color: #34A853">${localizer("Active")}</span>`);
                        }
                        else if (options.data.Status === 2) {
                            $(cellInfo).append(`<span style = "color:#EA4335">${localizer("Inactive")}</span>`);
                        }
                    },
                    dataType: "number"
                },
                {
                    dataField: "CreatedBy",
                    caption: localizer("Created By"),
                    allowGrouping: false,
                    visible: false
                },
                {
                    dataField: 'Id',
                    caption: localizer('Action'),
                    alignment: 'center',
                    visible: rmApp,
                    showInColumnChooser: rmApp,
                    allowFiltering: false,
                    allowGrouping: false,
                    allowSorting: false,
                    allowExporting: false,
                    width:"auto",
                    cellTemplate: function (cellInfo, options) {
                        //if (options.data.EventId !== 5 && options.data.EventId !== 4 && options.data.TransferId !== 2) {
                        //    $(cellInfo).append(`<a href="Javascript:;"  pop-id="${options.value}"  data-id="${options.value}" data-name="${options.data.Name}" data-status="${options.data.Status}" data-joining="${options.data.ServiceDate}" onClick="employee.state(this)" class="mr-2"><i class="${options.data.Status === 1 ? "fas fa-times text-danger" : "fas fa-check text-success"} font-weight-bold"></i></a>`)
                        //    $("<div p-id='" + options.value + "' p-msg='" + (options.data.Status === 1 ? localizer('Deactivate') : localizer('Activate')) + "'></div>").appendTo(cellInfo);
                        //}
                        if (options.data.IsRamanaApplicable) {
                            if (options.data.EventId === 3 && options.data.TransferId === 2 && options.data.EmployeeRamanaId != null) {
                                $("<a />").attr("href", "javascript:void(0)").append('<i class="fas fa-print"></i>').on("click", function () {
                                    employee.printRamana(options.data)
                                }).appendTo(cellInfo);
                            }
                        }
                    },
                    dataType: "number"
                }
            ],
            onContentReady: function () {
                $('[p-id]').each(function () {
                    (function (iter) {
                        $(iter).dxPopover({
                            contentTemplate: function () {
                                return ($(iter).attr("p-msg"));
                            },
                            showEvent: "mouseenter",
                            hideEvent: "mouseleave",
                            position: "top",
                            target: `[pop-id="${$(iter).attr("p-id")}"]`
                        })
                    })(this);

                });

            },
            onToolbarPreparing: function (e) {
                e.toolbarOptions.items.unshift(
                    {
                        location: "after",
                        widget: "dxButton",
                        options: {
                            text: localizer("Add New"),
                            width: 136,
                            onClick: function (e) {
                                return this._$element.attr("data-nav", "employeeBasicInfo")
                            }
                        }
                    },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("employee-list");
                            globalSetting.get(function (data) {
                                employee.print(data.IsDarbandiApplicable, data.IsHeadDepartmentApplicable, data.IsRamanaApplicable);
                            })
                        }
                    }
                );
            },


            paging: {
                pageSize: 50
            },
            pager: {
                allowedPageSizes: [50, 100, 150],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Employees') + ")",
                showInfo: true,
                showNavigationButtons: true,
                showPageSizeSelector: true,
                visible: true
            }
        }).dxDataGrid('instance');
    },

    state: function (ctx) {
        let employeeId = $(ctx).attr('data-id');
        let status = Number($(ctx).attr('data-status'));
        let employeeName = $(ctx).attr('data-name');
        let nServiceDate = $(ctx).attr('data-joining');
        //for calculation restiction
        var disableAfter = dateMiti.mitiFor();
        var disableBefore = nServiceDate;

        let _confirm = $.confirm({
            type: status === 1 ? 'red' : 'green',
            escapeKey: 'btnClose',
            columnClass: 'col-md-4',
            title: status === 1 ? localizer("Inactivating") + " - <span style = 'color:#EA4335'><i>" + employeeName + "</i></span>" : localizer("Activating") + " - <span style = 'color:#34A853'><i>" + employeeName + "</i></span>",
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-confirm">
                                    <input type="hidden" name="employeeId" value="${employeeId}" data-val="true">
                                    <input type="hidden" name="status" id="status" value="${status}" data-val="true">
                                    <input type="hidden" name="nServiceDate" id="nServiceDate" value="${nServiceDate}" data-val="true">
                                    <div class="form-group">
                                        <input type="text" id="nLogDate" autocomplete="new-password" data-label="${localizer("Miti")}" class= "form-control form-control-sm mask-np-date " data-req="true" data-disable-after="${disableAfter}" data-disable-before="${disableBefore}" />
                                    </div>
                                    <div class="form-group">
                                        <input type="text" id="remarks" data-label="${localizer("Reason")}" class="form-control" data-req="true" />
                                    </div>
                                     <div class="form-group form-footer  float-right">
                                        <button type="submit" class="btn btn-sm ${status === 1 ? 'btn-danger' : 'btn-success'}" data-style="expand-left">${status === 1 ? localizer('Deactivate') : localizer('Activate')}</button>
                                        <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer('Close')}</button>
                                    </div>
                                </form>
                            </div>
                        </div>`;
                } return html;
            },
            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },
            onContentReady: function () {
                let frm = _confirm.$content.find('.form-confirm');
                common.validateForm(frm);

                // bind to events
                var jc = this;
                this.$content.find('form').on('submit', function (e) {
                    // if the user submits the form by pressing enter in the field.
                    e.preventDefault();
                    jc.$$formSubmit.trigger('click'); // reference the button and click it
                });

                frm.submitForm({
                    url: rootPath + 'hrm/employee/employeestate',
                    data: { employeeId: employeeId, nLogDate: nLogDate, remarks: remarks, status: status, nServiceDate: nServiceDate },
                    beforeSend: function () {
                        //manually entry future date as max date can be current date and lower then min date
                        var nLogDate = frm.find('#nLogDate').val();
                        let currentMiti = dateMiti.mitiFor().split('-');
                        var currentMitiValue = parseInt(currentMiti[0] + currentMiti[1] + currentMiti[2]);
                        var enteredMiti = nLogDate.split('-');
                        var enteredMitiValue = parseInt(enteredMiti[0] + enteredMiti[1] + enteredMiti[2]);
                        var minMitiValue = parseInt(enteredMiti[0] + enteredMiti[1] + enteredMiti[2]);

                        //Max date calculation
                        if (enteredMitiValue > currentMitiValue) {
                            $.alert({
                                type: 'red',
                                icon: 'fas fa-exclamation',
                                title: '',
                                content: `<h4>${localizer('Entered miti should not be greater then current miti !')}</h4>`
                            });
                            return false;
                        }
                        //Min date calculation
                        if (enteredMitiValue < minMitiValue) {
                            $.alert({
                                type: 'red',
                                icon: 'fa fa-warning',
                                title: '',
                                content: `<h4>${localizer('Entered miti should not be smaller then joining miti !')}</h4>`
                            });
                            return false;
                        }

                        return true;
                    },

                    onSuccess: function (response) {
                        common.validateResponse(response);
                        common.parseResponse(response, function (response) {
                            _confirm.close();
                            employee.layout();
                            employee.getGrid(function () {
                                employee.print();
                            });
                            //to refresh the Role management list
                            roleManagement.getUser();
                        });
                    }
                });
            }
        });
    },

    printRamana: function (ctx) {
        $.ajax({
            url: rootPath + 'hrm/employee/getprintemployeeramana',
            data: { id: ctx.Id, serviceDate: ctx.ServiceDate },
            success: function (response) {
                common.parseResponse(response, function (response) {
                    //console.log(response[0]);
                    var currentDate = new Date().toISOString().slice(0, 10);
                    var employeeDetail = response[0].EmployeeDetail[0];
                    var leavedetail = response[0].LeaveDetail;
                    employeeDetail.RamanaDate = dateMiti.getMiti(employeeDetail.RamanaDate);
                    employeeDetail.SalaryAllowanceDate = dateMiti.getMiti(employeeDetail.SalaryAllowanceDate);
                    employeeDetail.ProvidentFundDeductionDate = dateMiti.getMiti(employeeDetail.ProvidentFundDeductionDate);
                    employeeDetail.TermInsuranceDeductionDate = dateMiti.getMiti(employeeDetail.TermInsuranceDeductionDate);
                    employeeDetail.PatraDate = dateMiti.getMiti(employeeDetail.PatraDate);


                    let nMonth = common.getMonthList();
                    let $select = $("<select/>");
                    $select.html(nMonth);
                    var gradeIncrementMonth = $("option[value='" + employeeDetail.GradeIncrementMonth + "']", $select).text();
                    var salaryAllowanceDate = employeeDetail.SalaryAllowanceDate.split("-")[0];
                    var providentFundDeductionDate = employeeDetail.ProvidentFundDeductionDate.split("-")[0];
                    var termInsuranceDeductionDate = employeeDetail.TermInsuranceDeductionDate.split("-")[0];
                    var dressAllowance = employeeDetail.DressAllowance !== 0.00 ? employeeDetail.DressAllowance : "नलिएको।";

                    var treatmentAllowance = employeeDetail.TreatmentAllowance !== 0.00 ? employeeDetail.TreatmentAllowance : "भुक्तानी नलिएको।";
                    var transferDailyVisitAllowance = employeeDetail.TransferDailyVisitAllowance !== 0.00 ? employeeDetail.TransferDailyVisitAllowance : "नलिएको।";
                    var tax = employeeDetail.Tax !== 0.00 ? employeeDetail.Tax : "नियमानुसार भएको।";
                    let html = ``;
                    html += `<div class="page-header" style="font-family: kalimati">
                                <div class="header" style="top:0;left:0;bottom: 0;width: 100%;">
                                    <div style="display:flex; justify-content:space-between;">
                                         <div>
										    <img src="/common/images/gov-logo.jpg" width="90" height:"90" />
									    </div>
									    <div style="text-align:center;flex-grow: 5;">
									    <p style="font-weight:bold; margin:0; padding:0;color:#FF0000;font-family:kalimati;font-size:30px">${employeeDetail.OfficeName}</p>
										    <h3 style="font-weight:bold; margin:0; padding:0;color:#FF0000;font-family:kalimati;font-size:30px">${employeeDetail.OfficeSubtitle1}</h3>
										    <h2 style="font-weight:bold; margin-top:-4px; margin-left:0; margin-bottom: 0; margin-right: 0; padding:0;color:#FF0000;font-family:kalimati;font-size:34px">${employeeDetail.OfficeSubtitle2}</h2>
										    <p style="margin-left:0; margin-bottom: 0; margin-right: 0; padding:0;color:#FF0000;font-family:kalimati;font-size:12px">${employeeDetail.OfficeSubtitle3}</p>
									    </div>
									    <div style="width:14%" id="qrCodediv">

									    </div>
                                    </div>
                                    <div style="display: flex; justify-content: space-between; margin-bottom:0;">
                                        <div style="text-align:left">
                                            <p style="margin:0; padding:0;text-align:left">
                                                प.सं.: <span style="font-size:12px">${employeeDetail.FiscalYearName}</span>
                                                <br />
                                                च.नं.:<span style="font-size:12px"></span>
                                            </p>

                                        </div>
                                        <div style="text-align:right">

                                        </div>
                                    </div>
                                    <hr style="display: block; height: 5px;border: 0; border-top: 3px solid #FF0000; margin-top: 0;">
                                    <div>
                                       <p style="margin:0; padding:0;text-align:right;">मिति: <span style="font-size:12px">${currentDate}</span></p>
                                    </div>
                                    <div style="display: flex; justify-content: space-between; margin-bottom:0">
                                        <div style="text-align:left">
                                            <p style="margin:0; padding:0;"><span style="font-size:12px"><b>श्री जिल्ला प्रशासन कार्यालय, <br/>${employeeDetail.DistrictName}</b></span></p>
                                        </div>
                                    </div>
                                    <div>
                                        <p style="margin:0; padding:0;text-align:center;"><b>विषय: रमाना पत्र</b></p>
                                    </div>
                                    <div style="display:flex">
                                        <div class='col-12'>
                                            <p style="text-indent:50px">
                                                श्री गृह मन्त्रालय निजामती कर्मचारी प्रशासन शाखाको च.नं नि.क.प्र. ${employeeDetail.ChallaniNo} मिति ${employeeDetail.PatraDate} को पत्र बमोजिम तहाँ कार्यलयमा कामकाज गर्न खटाईएका
                                                ${employeeDetail.EmployeeDesignation} (${employeeDetail.LevelName}) श्री ${employeeDetail.EmployeeName} लाई निजको देहायको विवरण सहितको रमना पत्र दिई हाजिर हुन पठाइएको व्यहोरा अनुरोध छ।
                                            </p>
                                        </div>
                                    </div>
                                    <div style="display:flex">
                                        <div>
                                            <span> 1. कर्मचारीको नाम थर : ${employeeDetail.EmployeeName}</span> <span style="padding-left:40px">2. कर्मचारी संकेत नं : ${employeeDetail.EmployeeNo}</span><br/>
                                            <span>3. साविक : क) पद : ${employeeDetail.DesignationName}</span> <span style="padding-left:40px">ख) श्रेणी : ${employeeDetail.LevelName}</span><span style="padding-left:40px">ग) सेवा : ${employeeDetail.ServiceTypeName}</span>
                                            <span style="padding-left:40px">घ) समूह :${employeeDetail.DepartmentName}</span><br/>
                                            <span style="padding-left:90px">ङ) कार्यालय : ${employeeDetail.OfficeName},${employeeDetail.DistrictName}</span>
                                            <br/>
                                            <span>4. साविक भएको : क) पद : ${employeeDetail.TransferDesignationName}</span> <span style="padding-left:40px">ख) श्रेणी : ${employeeDetail.TransferLevelName}</span><span style="padding-left:40px">ग) सेवा : ${employeeDetail.TransferServiceType}</span>
                                            <span style="padding-left:40px">घ) समूह :${employeeDetail.TransferDepartmentName}</span><br/>
                                            <span style="padding-left:135px">ङ) कार्यालय : ${employeeDetail.TransferOfficeName}, ${employeeDetail.DistrictName}</span><br/>
                                            <span>5. वरबुझारथ सम्बन्धी विवरण : वरबुझारथ गरेको।</span><br/>
                                            <span>6. रमाना लागु हुने मिति : ${employeeDetail.RamanaDate}</span><br/>
                                            <span>7. रमाना पत्रको मितिसम्म संचित बिदाको विवरण : (२०७८ मंसिर मसान्त सम्म)</span><br/>                    
                                       `;
                    for (let i = 0; i < leavedetail.length; i++) {
                        html += `
                                   <span style="padding-left:40px"></span>${i + 1}) ${leavedetail[i].Leavetype} : ${leavedetail[i].LeaveTaken}
                                `;
                    }
                    html += ` </div>
                                    </div>
                                    <div style="display:flex">
                                        <div class='col-12'>
                                            <p>
                                                <span>8. खाईपाई आएको मासिक : </span><br/>
                                                <span style="padding-left:90px">क) तलब : ${employeeDetail.Salary}</span> <span style="padding-left:40px">ख) तलब बृद्धि : ${employeeDetail.SalaryIncrement}</span>
                                                <span style="padding-left:40px">ग) ग्रेड बृद्धि हुने महिना : ${gradeIncrementMonth}</span><br/>
                                                <span style="padding-left:90px">घ) महङ्गी भत्ता : ${employeeDetail.ExpensesAllowance}</span>
                                                <span>
                                                    9. तलब भत्ता भुक्तानी भएको अन्तिम मिति: ${salaryAllowanceDate} मंसिर मसान्त सम्म<br/>
                                                    10. कर्मचारी सञ्चय कोष कट्टी अन्तिम मिति: ${providentFundDeductionDate} मंसिर मसान्त सम्म (नियमानुसार कट्टी)<br/>
                                                    11. सावधिक बिमा कट्टी अन्तिम मिति: ${termInsuranceDeductionDate} मंसिर मसान्त सम्म(नियमानुसार कट्टी)<br/>
                                                    12. पोशाक भत्ता : ${dressAllowance}<br/>
                                                    13. उपचार खर्च: ${treatmentAllowance}<br/>
                                                    14 सरुवा दैनिक भ्रमण खर्च : ${transferDailyVisitAllowance}<br/>
                                                    16 आयकर कट्टी :${tax}<br/>
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                    <div  style="text-align:right">
                                        <div class='col-12'>
                                            <p>
                                                ...........................................<br/>
                                                ${employeeDetail.SignedBy}<br/>
                                                ${employeeDetail.SignByDesignation}
                                            </p>
                                        </div>
                                    </div>
                                    <div  style="text-align:left">
                                        <div class='col-12'>
                                            <p><b>
                                            बोधार्थ:<br/>
                                            <span style="text-indent:40px">श्री गृह मन्त्रालउय निजामती कर्मचारी प्रशासन शाखा काठमाण्डौ।<br/>
                                            श्री सङ्घीय मामिला तथा सामान्य प्रशासन मन्त्रालय कर्मचारी प्रशासन महाशाखा सिंहदरबार।<br/>
                                            श्री राष्ट्रिय किताबखाना हरिहरभवन ललितपुर।<br/>
                                            श्री कर्मचारी सञ्चयकोष ठमेल काठमाण्डौ<br/>
                                            श्री नागरिक लगानी कोष नयाँ बानेश्वर काठमाण्डौ<br/>
                                            श्री कोष तथा लेखा नियन्त्रक कार्यालय बाँके/काठमाण्डौ।<br/>
                                            श्री ${employeeDetail.OfficeName} (${employeeDetail.DepartmentName}), ${employeeDetail.DistrictName}<br/>
                                            ${employeeDetail.DesignationName} श्री ${employeeDetail.EmployeeName} – कामकाज गर्न खटाएको कार्यालयमा हाजिर हुन जानु हुन</span>
                                                </b>
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            `;
                    $(html).printThis({ importCSS: false });
                });
            }
        });
    }

};

$(document).ready(function () {
    employee.init();
});

