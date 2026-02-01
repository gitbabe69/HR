var assignEmployeeLeave = {
    data: [],
    leaveTypeData: [],
    grid: null,
    init: function () {
        $(document).on('click', '[data-nav="assign-Employee-Leave"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="assign-Employee-Leave"]');
            common.setTitle(localizer('Assign Employee Leave'));
            assignEmployeeLeave.layout();
            
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
            <div class="col-md-12">
                <div class="card-body">
                    <form class="form-assign-employee-leave">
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
                                <div class="form-group col-md-3">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Year")}*" id="Year" name="Year"></select>
                                </div> 
                                <div class="form-group col-md-3">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}*" id="OfficeId"></select>
                                </div>
                                <div class="form-group col-md-3" >
                                    <button type="submit" id="submit" class="btn btn-primary mt-4 btn-sm btn-ticket-report"><i class="fa fa-search"></i></button>
                                    <button type="button" class="btn-sm collapsed mt-4 btn btn-default " data-toggle="collapse" data-target="#data-collapse" aria-expanded="false"><i class="fa fa-filter"></i> ${localizer("Additional search option")}</button>
                                </div>
                        </div>
                    </form>
                    <div>
                        <table class="table table-sm table-hover table-striped table-bordered" data-list="assignEmployeeLeave_List">
                           
                        </table>
                            <div class="form-group form-footer float-right showSubmit">
                                <button type="submit" class="btn btn-primary float-right" id="btnSubmit">${localizer("Save")}</button>
                            </div>
                    </div>                                      
                </div>  
            </div>
        </div>
         `;
        common.setWorkspace(html);
        common.validateForm('.form-assign-employee-leave');
        $(".chosen-select").chosen({ width: "100%" });
        office.get(function (response) {
            $("#OfficeId").loadList({
                source: response.OfficeDetail,
            });
            if (response.OfficeDetail.length === 1) {
                $("#OfficeId option:eq(1)").attr("selected", "selected");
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

        fiscalyear.get(function (response) {
            let options = `<option value ="">${localizer("-- Select --")}</option>`;
            (response || []).forEach(x => {
                options += `<option value="${x.Id}" ${x.IsActive ? 'selected' : response.length === 1 ? 'selected' : ''} data-start='${x.Start}'>${x.Name}</option>`;
            });
            $("#Year").html(options).trigger("change");
            $('#Year').trigger('chosen:updated');
        });
        $(".showSubmit").hide();
        $(".form-assign-employee-leave").getReportData({
            beforeSend: function () {
                let year = $('#Year').val();
                var officeId = $("#OfficeId").val();
                if (year === '' || officeId === '') {
                    $.alert({
                        type: 'red',
                        icon: 'fas fa-exclamation',
                        title: '',
                        content: `<h4>${localizer("Please select the year and office !")}</h4>`
                    });
                    return false;
                }
                showLoader();
                return true;
            },
            url: rootPath + 'hrm/setup/getassignemployeeleave',
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    assignEmployeeLeave.leaveTypeData = response[0].LeaveType;
                    let leaveTypeAll = response[0].LeaveType || [];
                    let employeeLeaveDetail = response[0].TotalLeaveDetail || [];
                    let header = [];
                    let dataSource = [];
                    header.push({
                        dataField: 'Employee',
                        caption: localizer('Employee'),
                        allowEditing: false,
                        allowSorting: false
                    });

                    leaveTypeAll.forEach(x => {
                        header.push({
                            dataField: 'Name',
                            caption: x.Name,
                            columns: [{
                                dataField: x.Id + '_LastYear',
                                caption: localizer('Opening'),
                                id: x.Id,
                                allowSorting: false
                            },
                            {
                                dataField: x.Id + '_ThisYear',
                                caption: localizer('Current'),
                                 allowSorting: false
                            }]
                        });
                    });
                    dataSource.push({ isManualRow: true });
                    employeeLeaveDetail.forEach(x => {
                        let row = {
                            Employee: x.Employee + " " + "[" + parseString(x.EmployeeNo) + "]",
                            EmployeeId: x.EmployeeId,
                            FiscalYearId: $('#Year').val()
                        };
                        leaveTypeAll.forEach(y => {
                            let temp = Enumerable.from(x.LeaveTypeDetail).where(x => x.LeaveTypeId == y.Id).firstOrDefault();
                            row[y.Id + '_LastYear'] = temp ? temp.Opening : '';
                            row[y.Id + '_ThisYear'] = temp ? temp.Current : '';
                        });
                        dataSource.push(row);
                    });

                    $('[data-list="assignEmployeeLeave_List"]').dxDataGrid({
                        columns: header,
                        onRowUpdating: function (o) {
                            let isManual = o.key.isManualRow;
                            if (isManual) {
                                let leaveType = Enumerable.from(Object.keys(o.newData)).firstOrDefault(x => x !== 'isManualRow');
                                if (leaveType) {
                                    let arr = leaveType.split('_');
                                    let val = o.newData[leaveType];
                                    let maxValObj = Enumerable.from(assignEmployeeLeave.leaveTypeData).firstOrDefault(x => x.Id === Number(arr[0]));
                                    if (maxValObj) {
                                        if (arr[1] === 'LastYear') {
                                            if (maxValObj.MaximumLimit < Number(val)) {
                                                o.newData[leaveType] = maxValObj.MaximumLimit;
                                            }
                                        }
                                        else if (arr[1] === 'ThisYear') {
                                            if (maxValObj.DefaultValue < Number(val)) {
                                                o.newData[leaveType] = maxValObj.DefaultValue;
                                            }
                                        }
                                        
                                    }
                                }

                            }
                        },
                        onRowPrepared: function (o) {
                            if (o.rowType === 'data' && o.data.isManualRow) {
                                o.rowElement.addClass('table-primary');
                            }
                        },
                        onRowUpdated: function (o) {
                            if (o.data.isManualRow) {
                                let data = o.component.option('dataSource');
                                let keys = Object.keys(o.data);
                                keys = Enumerable.from(keys).where(x => x !== 'isManualRow').toArray();
                                $(data).each(function (idx, val) {
                                    keys.forEach(a => {
                                        val[a] = o.data[a];
                                    });
                                });
                                o.component.option('dataSource', data);
                            }
                        },
                        dataSource: dataSource,
                        allowColumnResizing: true,
                        columnAutoWidth: true,                       
                        columnResizingMode: "widget",
                        showBorders: true,
                        showRowLines: true,
                        editing: {
                            mode: 'cell',
                            allowUpdating: true
                        },
                        paging: {
                            enabled: false
                        }
                    });
                });
                $(".showSubmit").show();
                hideLoader();
            }
        });

        $("#btnSubmit").on('click', function () {
            let data = $('[data-list="assignEmployeeLeave_List"]').dxDataGrid('instance').option('dataSource');
            let saveData = [];
            data.forEach(x => {
                if (x.EmployeeId) {                                   
                    assignEmployeeLeave.leaveTypeData.forEach(y => {
                       
                        let a = {};     
                        a.EmployeeId = x.EmployeeId;
                        a.FiscalYearId = x.FiscalYearId;
                        a.LeaveTypeId = y.Id;
                        a.Opening = Enumerable.from(data).where(b => b.EmployeeId === x.EmployeeId).select(b => b[y.Id + '_LastYear']).firstOrDefault();
                        a.Current = Enumerable.from(data).where(b => b.EmployeeId === x.EmployeeId).select(b => b[y.Id + '_ThisYear']).firstOrDefault();
                        saveData.push(a);
                    });
                }
            });
            $.ajax({
                url: rootPath + 'hrm/setup/postassignemployeeleave',
                type: 'post',
                data: { assignemployeeleave: saveData },
                success: function (response) {
                    common.handleMessage(response);
                }
            });
        });
    }
};
$(document).ready(function () {
    assignEmployeeLeave.init();
});

 ////Header Start
                    //tableHeader += `<tr>
                    //                    <th rowspan="3" class="text-center">${localizer("Employee")}</th>`;
                    //for (let i = 0; leaveTypeAll[i]; i++) {
                    //    tableHeader += `<th colspan="2" class="text-center">${leaveTypeAll[i].Name}</th>`;

                    //}
                    //tableHeader += `</tr >`;
                    //tableHeader += `<tr>`;
                    //for (let i = 0; leaveTypeAll[i]; i++) {
                    //    tableHeader += `<th class="text-center">${localizer("Last year")}</th>
                    //                    <th class="text-center">${localizer("This Year")}</th>`;
                    //}
                    //tableHeader += `</tr>`;
                    //tableHeader += `<tr>`;
                    //for (let i = 0; leaveTypeAll[i]; i++) {
                    //    tableHeader += ` <th leaveTypeId="${leaveTypeAll[i].Id}"><input type="text" class="form-control input-sm text-center LastYearHeader" style="width:50px"/></th>
                    //                     <th leaveTypeId="${leaveTypeAll[i].Id}"><input type="text" class="form-control input-sm text-center ThisYearHeader"  style="width:50px"/></th>`;
                    //}
                    //tableHeader += `</tr>`;
                    //$('[data-list="table-header"]').html(tableHeader);
                    //Header End
                    ////Body
                    //let TotalLeaveDetail = response[0].TotalLeaveDetail;
                    //if (TotalLeaveDetail !== null) {
                    //    for (let i = 0; TotalLeaveDetail[i]; i++) {
                    //        let leavetype = TotalLeaveDetail[i].LeaveTypeDetail;
                    //        tableBody += `<tr>
                    //            <td employeeId="${TotalLeaveDetail[i].EmployeeId}">${TotalLeaveDetail[i].Employee} [${TotalLeaveDetail[i].EmployeeNo}]</td>`;
                    //        if (leavetype === null) {
                    //            for (let i = 0; leaveTypeAll[i]; i++) {
                    //                tableBody += `
                    //                    <td assignLeaveId="0"  leaveTypeId="${leaveTypeAll[i].Id}" assignType="lastyear">
                    //                        <input type="text" class="form-control input-sm text-center LastYearHeader" style="width:50px" />
                    //                    </td>
                    //                    <td assignLeaveId="0" leaveTypeId="${leaveTypeAll[i].Id}" assignType="thisyear">
                    //                        <input type="text" class="form-control input-sm text-center ThisYearHeader"  style="width:50px" />
                    //                    </td>`;
                    //            }
                    //        }
                    //        else {
                    //            for (let i = 0; leaveTypeAll[i]; i++) {
                    //                var assignLeave = leavetype.filter(x => x.LeaveTypeId === leaveTypeAll[i].Id);
                    //                if (assignLeave.length > 0) {
                    //                    tableBody += `
                    //                    <td assignLeaveId="${assignLeave[0].LeaveTypeId}" leaveTypeId="${leaveTypeAll[i].Id}" assignType="lastyear">
                    //                        <input type="text" class="form-control input-sm text-center LastYearHeader" style="width:50px" value="${assignLeave[0].Opening}" />
                    //                    </td>
                    //                    <td assignLeaveId="${assignLeave[0].LeaveTypeId}" leaveTypeId="${leaveTypeAll[i].Id}" assignType="thisyear">
                    //                        <input type="text" class="form-control input-sm text-center ThisYearHeader" style="width:50px" value="${assignLeave[0].Current}" />
                    //                    </td>`;
                    //                }
                    //                else {
                    //                    tableBody += `
                    //                    <td assignLeaveId="0"  leaveTypeId="${leaveTypeAll[i].Id}" assignType="lastyear">
                    //                        <input type="text" class="form-control input-sm text-center LastYearHeader" style="width:50px" />
                    //                    </td>
                    //                    <td assignLeaveId="0" leaveTypeId="${leaveTypeAll[i].Id}" assignType="thisyear">
                    //                        <input type="text" class="form-control input-sm text-center ThisYearHeader"  style="width:50px" />
                    //                    </td>`;
                    //                }
                    //            }
                    //        }
                    //        tableBody += `</tr>`;
                    //    }
                    //    $('[data-list="assignEmployeeLeave_List"]').html(tableBody);
                    //    $(".showSubmit").show();
                    //}
                    //else {
                    //    tableBody += `<tr><td class="text-center" colspan="23">${localizer("Record Not Found")}</td></tr>`;
                    //    $('[data-list="assignEmployeeLeave_List"]').html(tableBody);
                    //}
                    ////Body End
  //leaveTypeAll.forEach(x => {                   
                    //    header.push({
                    //        dataField: 'Name',
                    //        caption: x.Name,
                    //        columns: [{
                    //            customizeText: function (cellInfo, options) {
                    //              return  $(cellInfo).append(`<input type="text"/>`);
                    //            }
                    //        },
                    //        {
                    //            customizeText: function (cellInfo, options) {
                    //              return  $(cellInfo).append(`<input type="text"/>`);
                    //            }
                    //        }]
                    //    });
                    //});
//$("#btnSave").on('click', function () {
//    var table = document.getElementById("assignLeave");
//    var assignemployeeleave = [];
//    for (var i = 3, row; row = table.rows[i]; i++) {
//        for (var j = 1, col; col = row.cells[j]; j += 2) {
//            var Opening = $(row.cells[j]).find('input').val();
//            var Current = $(row.cells[j + 1]).find('input').val();
//            assignemployeeleave.push({
//                FiscalYearId: $('#Year').val(),
//                EmployeeId: $(row.cells[0]).attr("employeeId"),
//                LeaveTypeId: $(col).attr("leaveTypeId"),
//                Opening: (parseInt(Opening)) ? Opening : 0,
//                Current: (parseInt(Current)) ? Current : 0,
//                Total: 0
//            });
//        }
//    }
//    $.ajax({
//        url: rootPath + 'hrm/setup/postassignemployeeleave',
//        type: 'POST',
//        data: { assignemployeeleave: assignemployeeleave },
//        onSuccess: function (response) {
//        }
//    });
//});


//$(".form-assign-employee-leave-bulk").submitForm({
//    url: rootPath + 'hrm/setup/postassignemployeeleave',
//    method: 'post',
//    beforeSend: function (e, options) {
//        options.frmData = { model: employeeLeave.grid.getDataSource()._items, employeeId: $('#L_EmployeeId').val() };
//        options.isFormData = false;
//        return true;
//    },
//    onSuccess: function (response) {
//        common.parseResponse(response, function (response) {
//            employeeLeave.get();
//        });
//    }
//});
