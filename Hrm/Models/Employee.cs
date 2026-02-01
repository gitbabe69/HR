using Helper;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text;

namespace Hrm.Models
{
    public class Employee
    {
        public int Id { get; set; }
        public string Photo { get; set; }
        [TitleCase]
        public string Name { get; set; }
        public string Sex { get; set; }
        public string MaritalStatus { get; set; }
        [NotMapped]
        public string DateOfBirth { get; set; }
        [LowerCase]
        public int ReligionId { get; set; }
        public int CasteId { get; set; }
        public string EmailAddress { get; set; }
        public int EmployeeNo { get; set; }
        public long MobileNo { get; set; }
        [NotMapped]
        public string DecisionDate { get; set; }
        [NotMapped]
        public string ServiceDate { get; set; }
        public int OfficeId { get; set; }
        [NotMapped]
        public string Office { get; set; }
        public int DepartmentId { get; set; }
        [NotMapped]
        public string Department { get; set; }
        public int ServiceTypeId { get; set; }
        [NotMapped]
        public string ServiceType { get; set; }
        public int LevelId { get; set; }
        [NotMapped]
        public string Level { get; set; }
        public int DesignationId { get; set; }
        [NotMapped]
        public string Designation { get; set; }
        public int? DarbandiServiceId { get; set; }
        public int? DarbandiGroupId { get; set; }
        public string Remarks { get; set; }
        public string Address { get; set; }
        public int? ProvinceId { get; set; } = null;
        [NotMapped]
        public string Province { get; set; }
        public int? DistrictId { get; set; } = null;
        [NotMapped]
        public string District { get; set; }
        public int? LocalBodyId { get; set; } = null;
        [NotMapped]
        public string LocalBody { get; set; }
        [NotMapped]
        public List<int?> Role { get; set; }
        public bool IsDutyRosterApplied { get; set; }
        public bool IsMultiOfficePunchApplied { get; set; }
        public bool IsCAO { get; set; }
        public string PhoneNo { get; set; }
        public string BloodGroup { get; set; }
        public string CitizenshipNo { get; set; }
        public int CitizenshipIssueDistrictId { get; set; }
        [NotMapped]
        public string CitizenshipIssueDistrict { get; set; }
        public string CitizenshipIssueDate { get; set; }
        public int EventId { get; set; }
        public string EmployeeProvidentNo { get; set; }
        public string CitizenInvestmentTrustNo { get; set; }
        public string InsuranceNo { get; set; }
        public string PassportNo { get; set; }
        public string SSFNo { get; set; }
        public string PISNo { get; set; }
        public string PANNo { get; set; }
        public int BankId { get; set; }
        public string BankAC { get; set; }
        public int RollNo { get; set; }
        public int? EmployeeTypeId { get; set; } = null;

        public bool IsImpaired { get; set; }

    }
}
