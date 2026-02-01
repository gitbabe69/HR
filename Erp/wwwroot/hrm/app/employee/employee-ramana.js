var employeeRamana = {
    data: [],
    e_Id: 0,
    init: function () {
        $(document).on('click', '[data-tab="employeeRamana"]', function (e) {
            e.preventDefault();
            employeeRamana.e_Id = $('.form-employee #Id').val();
            employeeRamana.get(function () {
                employeeRamana.ramanaFormLayout();
                employeeRamana.create();
            });
           
            //
        });
    },
    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/employee/getemployeeramana',
            data: { employeeId: $('.form-employee #Id').val() },
            success: function (response) {
                common.parseResponse(response, function (response) {          
                   
                    employeeRamana.data = response[0];
                    if (employeeRamana.data) {
                        employeeRamana.data.RamanaDate = dateMiti.getMiti(employeeRamana.data.RamanaDate)
                        employeeRamana.data.SalaryAllowanceDate = dateMiti.getMiti(employeeRamana.data.SalaryAllowanceDate)
                        employeeRamana.data.ProvidentFundDeductionDate = dateMiti.getMiti(employeeRamana.data.ProvidentFundDeductionDate)
                        employeeRamana.data.TermInsuranceDeductionDate = dateMiti.getMiti(employeeRamana.data.TermInsuranceDeductionDate)
                        employeeRamana.data.PatraDate = dateMiti.getMiti(employeeRamana.data.PatraDate);
                    }
                    
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
                
            }
        })
    },
    ramanaFormLayout: function () {
        let html =
            `<form class="form-ramana">
                <input data-val="true" id="R_Id" name="Id" type="hidden">
                <input type="hidden" name="EmployeeId" id="R_EmployeeId" >
                    <div class="form-row">
                        <div class="row col-md-9">
                                <div class="col-md-3 mb-3">
                                    <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Ramana Miti")}" id="RamanaDate" name="RamanaDate" type="text"  data-req="true">
                                </div>
                                <div class="col-md-3 mb-3">
                                    <input class="form-control form-control-sm" data-label="${localizer("Salary")}" id="Salary" name="Salary" type="text" data-req="true" >
                                </div>
                                <div class="col-md-3 mb-3">
                                    <input class="form-control form-control-sm" data-label="${localizer("Salary Increment")}" id="SalaryIncrement" name="SalaryIncrement" data-req="true" type="text"/>
                                </div>
                                <div class="col-md-3 mb-3">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Grade Increment Month")}" id="GradeIncrementMonth" name="GradeIncrementMonth" data-req="true"></select>
                                </div>
                                <div class="col-md-3 mb-3">
                                    <input class="form-control form-control-sm" data-label="${localizer("Expenses Allowance")}" id="ExpensesAllowance" name="ExpensesAllowance" data-req="true" type="text"/>
                                </div>
                                <div class="col-md-3 mb-3">
                                    <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Salary Allowance Date")}" id="SalaryAllowanceDate" name="SalaryAllowanceDate" data-req="true" type="text"/>
                                </div>
                                <div class="col-md-3 mb-3">
                                    <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Provident Fund Deduction Date")}" id="ProvidentFundDeductionDate" name="ProvidentFundDeductionDate" data-req="true" type="text"/>
                                </div>
           
                                <div class="col-md-3 mb-3">
                                    <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Term Insurance Deduction Date")}" id="TermInsuranceDeductionDate" name="TermInsuranceDeductionDate" type="text" data-req="true"/>
                                </div>
                                <div class="col-md-3 mb-3">
                                    <input class="form-control form-control-sm" data-label="${localizer("Dress Allowance")}" id="DressAllowance" name="DressAllowance" type="text" data-req="true"/>
                                </div>                               
                                <div class="col-md-3 mb-3">
                                    <input class="form-control form-control-sm" data-label="${localizer("Treatment Allowance")}" id="TreatmentAllowance" name="TreatmentAllowance" type="text" data-req="true"/>
                                </div>
                                <div class="col-md-3 mb-3">
                                    <input class="form-control form-control-sm" data-label="${localizer("Transfer Daily Visit Allowance")}" id="TransferDailyVisitAllowance" name="TransferDailyVisitAllowance" type="text" data-req="true"/>
                                </div>
                                <div class="col-md-3 mb-3">
                                    <input class="form-control form-control-sm" data-label="${localizer("Tax")}" id="Tax" name="Tax" type="text" data-req="true" />
                                </div>                              
                                <div class="col-md-3 mb-3">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Signed By")}" id="R_SignedBy" name="SignedBy" type="text" data-req="true"></Select>
                                </div>
                                <div class="col-md-3 mb-3">
                                    <input class="form-control form-control-sm" data-label="${localizer("Challani No")}" id="ChallaniNo" name="ChallaniNo" type="text" data-req="true" />
                                </div>
                                <div class="col-md-3 mb-3">
                                    <input class="form-control form-control-sm mask-np-date" data-label="${localizer("Patra Date")}" id="PatraDate" name="PatraDate" type="text" data-req="true"/>
                                </div>
                                <div class="col-md-3 mb-3">
                                    <input class="form-control form-control-sm" data-label="${localizer("Employee Designation")}" id="EmployeeDesignation" name="EmployeeDesignation" type="text" data-req="true" />
                                </div>
                        </div>
                        <div class="col-md-3 mb-3">
                        </div>
                        <div class="form-group form-footer">
                            <button type="submit" class="btn btn-sm btn-primary pull-right btn-rounded ladda-button basic-ladda-button" data-style="expand-right">${localizer("Submit")}</button>
                            <a href="javascript:;" data-nav="employee" class="btn btn-sm btn-secondary pull-right btn-rounded ml-2">${localizer("Back To List")}</a>
                        </div>            
                    </div>
              </form>
        `;
        return html;
    },
    create: function () {
        debugger;
        $("#R_EmployeeId").val(employeeRamana.e_Id);
        let data = employeeRamana.data;
        let nMonth = dateMiti.getMonth();
        common.validateForm('.form-ramana');
        $(".chosen-select").chosen({ width: "100%" });

        employee.getDropdown(function (response) {
            $("#R_SignedBy").loadList({
                source: response,
                employeeDD: true,
            });
            if (response.length === 1) {
                $("#R_SignedBy option:eq(1)").attr("selected", "selected");
            }
        });
        common.getMonthList('#GradeIncrementMonth', nMonth, '-- Select --');
        $('#GradeIncrementMonth').trigger('chosen:updated');

        $('.form-ramana').submitForm({
            url: rootPath + 'hrm/employee/postemployeeramana',
            onSuccess: function (response) {
                employeeRamana.get(function () {
                    employeeRamana.create();
                });
            }
        });
       
        if (data) {
            setTimeout(function () {
                common.populateData(".form-ramana", data);
                $('#R_SignedBy').trigger('chosen:updated');
                $('#GradeIncrementMonth').trigger('chosen:updated');
            }, 500)
        }
       
              
    },
}
$(document).ready(function () {
    employeeRamana.init();
});