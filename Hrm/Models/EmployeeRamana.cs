using System;
using System.Collections.Generic;
using System.Text;
using System.ComponentModel.DataAnnotations.Schema;

namespace Hrm.Models
{
    public class EmployeeRamana
    {
        public int Id { get; set; }
        public int EmployeeId { get; set; }
        [NotMapped]
        public string RamanaDate { get; set; }
        public decimal Salary { get; set; }
        public decimal SalaryIncrement { get; set; }
        public int GradeIncrementMonth { get; set; }
        public decimal ExpensesAllowance { get; set; }
        [NotMapped]
        public string SalaryAllowanceDate { get; set; }
        [NotMapped]
        public string ProvidentFundDeductionDate { get; set; }
        [NotMapped]
        public string TermInsuranceDeductionDate { get; set; }
        public decimal DressAllowance { get; set; }
        public decimal TreatmentAllowance { get; set; }
        public decimal TransferDailyVisitAllowance { get; set; }
        public decimal Tax { get; set; }
        public int SignedBy { get; set; }
        public string ChallaniNo { get; set; }
        [NotMapped]
        public string PatraDate { get; set; }
        public string EmployeeDesignation { get; set; }

    }
}
