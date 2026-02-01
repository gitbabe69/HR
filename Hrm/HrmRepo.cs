using ErpSystem;
using Helper;
using Hrm.Models;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using System.Linq;
using System.Numerics;

namespace Hrm
{
    public class HrmRepo : HrmBase
    {
        private readonly SessionData sessiondata;
        private readonly SystemUser _systemUser;

        public HrmRepo(HrmDatabase db, SessionData sessiondata, SystemUser systemUser) : base(db)
        {
            this.sessiondata = sessiondata;
            _systemUser = systemUser;
        }

        public bool HasPermission(EHrmPermission permission)
        {
            var userId = sessiondata.CurrentUser.Id;
            var q = $@"Select p.* from UserPermission up Inner Join Permission p on up.PermissionId = p.Id
						Where up.UserId = {userId} and p.Name = '{permission.ToString()}';";
            return db.ExecuteDataTable(CommandType.Text, q).Rows.Count > 0;
        }

        public bool HasPermissions(EHrmPermission[] permissions)
        {
            if (permissions == null || sessiondata.CurrentUser == null)
                return false;

            var p = new List<SqlParameter>
            {
                new SqlParameter("@permissions", string.Join(',', permissions))
            };

            var userId = sessiondata.CurrentUser.Id;
            var q = $@"Select p.* from UserPermission up Inner Join Permission p on up.PermissionId = p.Id
						Where up.UserId = {userId} and p.Name in (Select Value from dbo.fn_SplitString(@permissions,','));";
            bool returnVal = db.ExecuteDataTable(CommandType.Text, q, p).Rows.Count > 0;
            if (!returnVal && permissions.Any(x => x == EHrmPermission.UserManagement))
            {
                //var sysU = DI.Instance.Resolve<SystemUser>();
                returnVal = _systemUser.IsModuleAdmin(EModule.HRM, userId);
            }
            return returnVal;
        }
       
        public bool HasPermissions(string permissions)
        {
            var userPermission = JsonConvert.DeserializeObject<List<string>>(permissions);
            List<bool> list = new List<bool>();
            if (new string[] { "+", "-" }.Contains(userPermission.FirstOrDefault()))
            {
                for (var i = 1; i < userPermission.Count; i++)
                {
                    list.Add(HasPermissions(new[] { (EHrmPermission)Convert.ToInt32(userPermission[i]) }));
                }
            }
            else
            {
                return HasPermissions(new[] { (EHrmPermission)Convert.ToInt32(userPermission[0]) });
            }

            if (userPermission.FirstOrDefault() == "+")
            {
                return !list.Any(x => x == false);
            }
            else
            {
                return list.Any(x => x == true);
            }
        }

        public object GetPermissions(int userId)
        {
            var p = new List<SqlParameter>()
            {
                new SqlParameter("userId",userId)
            };

            //       var q = @"Select(Select 
            //	p.Name as [Key] 
            //From Permission p 
            //Where exists(Select 1 from System.dbo.Module Where Name = 'Hrm' and ModuleAdmin = @userId and p.Name = 'UserManagement')
            //or p.Id in (Select PermissionId From UserPermission Where UserId = @userId)
            //For Json Path) as [Data]";
            var q = @"Select(Select 
						p.Name as [Key] 
					From Permission p 
					Where exists(Select 1 from dbo.Module Where Name = 'Hrm' and ModuleAdmin = @userId and p.Name = 'UserManagement')
					or p.Id in (Select PermissionId From UserPermission Where UserId = @userId)
					For Json Path) as [Data]";
            var result = db.ExecuteScalar(CommandType.Text, q, p);
            return result;
        }

        public object GetCurrentUserOffice()
        {
            var p = new List<SqlParameter>()
            {
                new SqlParameter("userId", sessiondata.CurrentUser.Id)
            };
            var q = @" Select OfficeId from EmployeeOffice where EmployeeId = @userId and Status = 1 ";
            return db.ExecuteScalar(CommandType.Text, q, p);
        }

        public object GetCurrentUserDepartment()
        {
            var p = new List<SqlParameter>()
            {
                new SqlParameter("userId", sessiondata.CurrentUser.Id)
            };
            var q = @" Select Top 1 OfficeId from EmployeeOffice where EmployeeId = @userId and Status = 1 order by ServiceDate desc";
            return db.ExecuteScalar(CommandType.Text, q, p);
        }

        #region General Setting
        public object GetGeneralSetting()
        {
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_GeneralSetting_Get");
            return result;
        }

        public object PostGeneralSetting(GeneralSetting model)
        {
            var p = model.PrepareSQLParameters();
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_GeneralSetting_Save", p);
            return result;
        }
        #endregion

        #region Department
        public object GetDepartment(int? id = null)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Department_Get", p);
        }
        public object GetDepartmentAll(int? id = null)
        {
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_DepartmentAll_Get");
        }

        public object GetDepartmentAccOffice(int[] oId)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@officeId", oId.ConvertToJSON());
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_GetDepartmentAccOffice", p);
        }

        public object PostDepartment(Department m)
        {
            var result = new DbResponse();

            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            if (db.ExecuteDataTable(CommandType.Text, "Select * from Department Where Id <> @id and Name = @name and Status='1'", p).Rows.Count > 0)
            {
                result.HasError = true;
                result.Message = "Duplicate Department name.";
                result.Key = "Name";
                return result;
            }

            result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_Department_Save", p);
            if (!result.HasError)
                m.Id = (int)result.Response;

            return result.HasError ? result : this.GetDepartment((int)result.Response);
        }

        public DbResponse DeleteDepartment(int id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@modifiedDate", DateTime.Now);
            p[2] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteNonQuery(CommandType.Text, "Update Department set Status = '2', ModifiedDate = @modifiedDate, ModifiedBy = @userId  where id = @id;", p);
        }
        #endregion

        #region Designation
        public object GetDesignationByLevelId(int? id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_DesignationbyLevelId", p);
            return result;
        }
        public object GetDesignation(int? id = null)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Designation_Get", p);
        }

        public object PostDesignation(Designation m)
        {
            var result = new DbResponse();
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            if (db.ExecuteDataTable(CommandType.Text, "SELECT * FROM Designation WHERE Id <> @id AND LevelId = @levelId AND Name = @name AND Status='1'", p).Rows.Count > 0)
            {
                result.HasError = true;
                result.Message = "Duplicate Designation(पद) in same Level(श्रेणी).";
                result.Key = "Name";
                return result;
            }

            result = db.ExecuteScalar(System.Data.CommandType.StoredProcedure, "sp_Designation_Save", p);
            if (!result.HasError)
                m.Id = (int)result.Response;

            return result.HasError ? result : this.GetDesignation((int)result.Response);
        }


        public DbResponse DeleteDesignation(int id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@modifiedDate", DateTime.Now);
            p[2] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteNonQuery(CommandType.Text, "Update Designation set Status = '2', ModifiedDate = @modifiedDate, ModifiedBy = @userId where id = @id;", p);
        }
        #endregion

        #region Level
        public object GetLevel(int? id = null)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Level_Get", p);
        }

        public object PostLevel(Level m)
        {
            var result = new DbResponse();
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            if (db.ExecuteDataTable(CommandType.Text, "Select * from Level where Id <> @id and Name=@name  and Status='1'", p).Rows.Count > 0)
            {
                result.HasError = true;
                result.Message = "Duplicate Level name.";
                result.Key = "Name";
                return result;
            }
            result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_Level_Save", p);
            return result.HasError ? result : this.GetLevel((int)result.Response);
        }

        public DbResponse DeleteLevel(int id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@modifiedDate", DateTime.Now);
            p[2] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteNonQuery(CommandType.Text, "Update Level set Status = '2', ModifiedDate = @modifiedDate, ModifiedBy = @userId where id = @id;", p);
        }
        #endregion

        #region ServiceType
        public object GetServiceType(int? id = null)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_ServiceType_Get", p);
        }

        public object PostServiceType(ServiceType m)
        {
            var result = new DbResponse();
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            if (db.ExecuteDataTable(CommandType.Text, "Select * from ServiceType where Id <> @id and Name = @name and Status='1'", p).Rows.Count > 0)
            {
                result.HasError = true;
                result.Message = "Duplicate Service Type name.";
                result.Key = "Name";
                return result;
            }
            result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_ServiceType_Save", p);

            return result.HasError ? result : this.GetServiceType((int)result.Response);
        }
        public object GetServiceTypeLeave(int servicetypeId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@servicetypeId", servicetypeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_ServiceTypeLeave_get", p);
            return result;
        }
        public object PostServiceTypeLeave(List<ServiceTypeLeave> leave, int servicetypeId, bool IsDefaultLeave, bool applyInAllEmployee)
        {
            var leaveDetails = leave.ConvertToJSON();
            var p = new SqlParameter[5];
            p[0] = new SqlParameter("@leaveDetails", leaveDetails);
            p[1] = new SqlParameter("@servicetypeId", servicetypeId);
            p[2] = new SqlParameter("@isDefaultLeave", IsDefaultLeave);
            p[3] = new SqlParameter("@UserId", sessiondata.CurrentUser.Id);
            p[4] = new SqlParameter("@applyInAllEmployee", applyInAllEmployee);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_ServiceTypeLeave_Save", p);
            return result;
        }
        public DbResponse DeleteServiceType(int id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            p[2] = new SqlParameter("@date", DateTime.Now);
            return db.ExecuteNonQuery(CommandType.Text, "Update ServiceType set Status = '2', ModifiedBy = @userId, ModifiedDate = @date where id = @id;", p);
        }


        #endregion

        #region Holiday
        public object GetEmployeeHoliday(int id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@employeeId", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Holiday_Employee", p);
        }
        public object GetHoliday(int? id = null)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Holiday_Get", p);
        }

        public object PostHoliday(Holiday m, DateTime? start, DateTime? end)
        {
            var result = new DbResponse();
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@provinceId", m.ProvinceId.ConvertToJSON()));
            p.Add(new SqlParameter("@officeId", m.OfficeId.ConvertToJSON()));
            p.Add(new SqlParameter("@departmentId", m.DepartmentId.ConvertToJSON()));
            p.Add(new SqlParameter("@religionId", m.ReligionId.ConvertToJSON()));
            p.Add(new SqlParameter("@casteId", m.CasteId.ConvertToJSON()));
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            p.Add(new SqlParameter("@start", start));
            p.Add(new SqlParameter("@end", end));
            //if (db.ExecuteDataTable(CommandType.Text, "Select * from Holiday where Id <> @id and Title = @title", p).Rows.Count > 0)
            //{
            //    result.HasError = true;
            //    result.Message = "Duplicate Holiday name.";
            //    result.Key = "Name";
            //    return result;
            //}
            result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_Holiday_Save", p);
            return result.HasError ? result : this.GetHoliday((int)result.Response);

        }

        public object DeleteHoliday(int id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@modifiedDate", DateTime.Now);
            p[2] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteScalar(CommandType.Text, "Update Holiday set Status = '2',ModifiedDate = @modifiedDate , ModifiedBy =@userId   where id = @id;;", p);
        }

        public object GetPreviousSummerWinterLeaveOfSameYear(int officeId)
        {
            var p = new List<SqlParameter>();
            p.Add(new SqlParameter("@officeId", $"[{officeId}]"));
            var q = @"select h.FromDate, h.ToDate, DATEDIFF(DAY, h.FromDate, h.ToDate) AS NumberOfDays from Holiday h
                where h.OfficeId = @officeId and h.IsSummerWinterLeave = 1 
                and (YEAR(h.FromDate) = YEAR(GETDATE())
                  OR YEAR(h.ToDate)   = YEAR(GETDATE()))";
            return db.ExecuteDataTable(CommandType.Text, q, p);
        }
        #endregion

        #region Country
        public object GetCountry(int? id = null)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Country_Get", p);
        }
        #endregion

        #region Province 
        public object GetProvince(int? id = null)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Province_Get", p);
        }

        #endregion

        #region District
        public object GetDistrict(int? id = null)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_District_Get", p);
        }
        #endregion

        #region LocalBody
        public object GetLocalBody(int? id = null)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_LocalBody_Get", p);
        }
        #endregion 

        #region Transfer Type
        public object GetTransferType()
        {
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_TransferType_Get");
            return result;
        }
        #endregion

        #region Qualification
        public object GetQualification(int? Id = null)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@Id", Id);
            return db.ExecuteScalar(System.Data.CommandType.StoredProcedure, "sp_Qualification_Get", p);
        }

        public object PostQualification(Qualification m)
        {
            var result = new DbResponse();
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            if (db.ExecuteDataTable(CommandType.Text, "Select * from Qualification Where Id<> @id and Name =@name and Status='1'", p).Rows.Count > 0)
            {
                result.HasError = true;
                result.Message = "Dublicate Qualification name.";
                result.Key = "Name";
                return result;
            }
            result = db.ExecuteScalar(System.Data.CommandType.StoredProcedure, "sp_Qualification_Save", p);

            return result.HasError ? result : this.GetQualification((int)result.Response);
        }
        public object DeleteQualification(int id)
        {

            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            p[2] = new SqlParameter("@date", DateTime.Now);
            return db.ExecuteScalar(CommandType.Text, "Update Qualification set Status = '2', ModifiedBy = @userId, ModifiedDate = @date where id = @id;", p);
        }
        #endregion

        #region Division
        public object GetDivision(int? id = null)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Division_Get", p);
        }
        #endregion

        #region Relation
        public object GetRelation(int? id = null)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@Id", id);
            return db.ExecuteScalar(System.Data.CommandType.StoredProcedure, "sp_Relation_Get", p);
        }
        public object PostRelation(Relation m)
        {
            var result = new DbResponse();
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            if (db.ExecuteDataTable(CommandType.Text, "Select * from Relation Where Id <> @id and Name = @name and Status='1'", p).Rows.Count > 0)
            {
                result.HasError = true;

                result.Message = "Dublicate relation name.";
                result.Key = "Name";
                return result;
            }
            result = db.ExecuteScalar(System.Data.CommandType.StoredProcedure, "sp_Relation_Save", p);

            return result.HasError ? result : this.GetRelation((int)result.Response);
        }
        public object DeleteRelation(int id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            p[2] = new SqlParameter("@date", DateTime.Now);
            return db.ExecuteNonQuery(CommandType.Text, "Update Relation set Status = '2', ModifiedBy = @userId, ModifiedDate = @date where id = @id;", p);
        }
        #endregion

        #region Religion
        public object GetReligion(int? id = null)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@Id", id);
            return db.ExecuteScalar(System.Data.CommandType.StoredProcedure, "sp_Religion_Get", p);
        }

        public object PostReligion(Religion m)
        {
            var result = new DbResponse();
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            if (db.ExecuteDataTable(CommandType.Text, "Select * from Religion Where Id <> @id and Name = @name and Status='1'", p).Rows.Count > 0)
            {
                result.HasError = true;
                result.Message = "Dublicate Religion name.";
                result.Key = "Name";
                return result;
            }
            result = db.ExecuteScalar(System.Data.CommandType.StoredProcedure, "sp_Religion_Save", p);

            return result.HasError ? result : this.GetReligion((int)result.Response);
        }

        public object DeleteReligion(int id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@Id", id);
            p[1] = new SqlParameter("@modifiedDate", DateTime.Now);
            p[2] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteNonQuery(CommandType.Text, "Update Religion set Status = '2',ModifiedDate = @modifiedDate , ModifiedBy =@userId   where id = @id;", p);
        }
        #endregion

        #region Caste
        public object GetCaste(int? id = null)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@Id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Caste_Get", p);
        }

        public object PostCaste(Caste m)
        {
            var result = new DbResponse();
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            if (db.ExecuteDataTable(CommandType.Text, "Select * from Caste Where Id <> @id and Name = @name and Status='1'", p).Rows.Count > 0)
            {
                result.HasError = true;
                result.Message = "Dublicate Caste name.";
                result.Key = "Name";
                return result;
            }
            result = db.ExecuteScalar(System.Data.CommandType.StoredProcedure, "sp_Caste_Save", p);

            return result.HasError ? result : this.GetCaste((int)result.Response);
        }

        public object DeleteCaste(int id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@Id", id);
            p[1] = new SqlParameter("@modifiedDate", DateTime.Now);
            p[2] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteNonQuery(CommandType.Text, "Update Caste set Status = '2',ModifiedDate = @modifiedDate , ModifiedBy = @userId where id = @id;", p);
        }
        #endregion

        #region All Employee Details

        #region validation
        public object DuplicateEmployeeEmail(string email, int? id = null)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@email", email);
            p[1] = new SqlParameter("@employeeId", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Employee_DuplicateEmail", p);
        }
        public object DuplicateEmployeeNo(Int64 empNo, int? id = null)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@employeeNo", empNo);
            p[1] = new SqlParameter("@employeeId", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Employee_DuplicateEmployeeNo", p);
        }
        public object DuplicateEmployeeMobile(Int64 mobileNo, int? id = null)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@mobileNo", mobileNo);
            p[1] = new SqlParameter("@employeeId", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Employee_DuplicateMobileNo", p);
        }
        
        #endregion

        #region Employee
        public object GetEmployeeGrid(int page = 1)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@page", page);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeGrid_Get", p);
            return result;
        }

        //public object GetEmployeeGrid(int page, int pageSize, string search, string sort)
        //{
        //    var p = new SqlParameter[5];
        //    p[0] = new SqlParameter("@page", page);
        //    p[1] = new SqlParameter("@pageSize", pageSize);
        //    p[2] = new SqlParameter("@search", string.IsNullOrWhiteSpace(search) ? DBNull.Value : (object)search);
        //    p[3] = new SqlParameter("@sort", string.IsNullOrWhiteSpace(sort) ? DBNull.Value : (object)sort);
        //    p[4] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);

        //    var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeGrid_Paged", p);

        //    return result;
        //}



        //public object GetEmployee(int? id = null, int? officeId = null, int page = 1)
        //{
        //    var p = new SqlParameter[3];
        //    p[0] = new SqlParameter("@id", id);
        //    p[1] = new SqlParameter("@officeId", officeId);
        //    p[2] = new SqlParameter("@page", page);
        //    return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Employee_Get", p);
        //}
        public object GetEmployee(int id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Employee_Get", p);
        }
        public object GetEmployeeDropdown(int? id = null)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteScalarString(CommandType.StoredProcedure, "sp_EmployeeDropDown_Get", p);
        }
        public object GetEmployeeDropdownAccOffice(int officeId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@officeId", officeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeDropDownAccOffice_Get", p);
            return result;
        }

        public object GetEmployeeDropDownAccMultipleOffice(int[] OfficeId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@officeId", OfficeId.ConvertToJSON());
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeDropDownAccMultipleOffice_Get", p);
            return result;
        }
        public object PostEmployee(Employee m, DateTime? serviceDate, DateTime? decisionDate, DateTime? dateOfBirth)
        {
            //Boolean isEdited = m.Id > 0;

            if (m.Name.Length < 5)
            {
                return new DbResponse
                {
                    HasError = true,
                    Key = "Name",
                    Message = "Employee name at least 5 characters long."
                };
            }

            if (!m.Name.Contains(" "))
            {
                return new DbResponse
                {
                    HasError = true,
                    Key = "Name",
                    Message = "Enter full name of employee."
                };
            }
            //var sysEmp = DI.Instance.Resolve<ErpSystem.SystemEmployee>();
            //var sysEmployee = sysEmp.Save(m.Id, m.Name, m.EmailAddress);
            //if (sysEmployee.HasError)
            //    return sysEmployee;
            //m.Id = (int)sysEmployee.Response;

            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@dateOfBirth", dateOfBirth));
            p.Add(new SqlParameter("@decisionDate", decisionDate));
            p.Add(new SqlParameter("@serviceDate", serviceDate));
            p.Add(new SqlParameter("@roleid", m.Role.ConvertToJSON()));
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_Employee_Save", p);
            //if (result.HasError && !isEdited)
            //{
            //    sysEmp.Delete(m.Id);
            //    return result;
            //}
            //return this.GetEmployee((int)result.Response);

            if (!result.HasError)
                m.Id = (int)result.Response;

            return result.HasError ? result : this.GetEmployee((int)result.Response);
        }

        //public object EmployeeState(int employeeId, DateTime? logDate, string remarks, int changeStatus)
        //{
        //    var result = new DbResponse();

        //    var p = new SqlParameter[5];
        //    p[0] = new SqlParameter("@employeeId", employeeId);
        //    p[1] = new SqlParameter("@logdate", logDate);
        //    p[2] = new SqlParameter("@remarks", remarks);
        //    p[3] = new SqlParameter("@changeStatus", changeStatus);
        //    p[4] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);

        //    result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_Employee_State", p);

        //    return result.HasError ? result : this.GetEmployee((int)result.Response);
        //}
        #endregion

        #region Employee Office
        public object GetEmployeeOffice(int employeeId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeOffice_Get", p);
            return result;
        }
        public object PostEmployeeOffice(EmployeeOffice m, DateTime? serviceDate, DateTime? decisionDate)
        {
            var p = new SqlParameter[19];
            p[0] = new SqlParameter("@id", m.Id);
            p[1] = new SqlParameter("@decisionDate", decisionDate);
            p[2] = new SqlParameter("@serviceDate", serviceDate);
            p[3] = new SqlParameter("@officeId", m.OfficeId);
            p[4] = new SqlParameter("@departmentId", m.DepartmentId);
            p[5] = new SqlParameter("@levelId", m.LevelId);
            p[6] = new SqlParameter("@designationId", m.DesignationId);
            p[7] = new SqlParameter("@serviceTypeId", m.ServiceTypeId);
            p[8] = new SqlParameter("@darbandiServiceId", m.DarbandiServiceId);
            p[9] = new SqlParameter("@darbandiGroupId", m.DarbandiGroupId);
            p[10] = new SqlParameter("@rollNo", m.RollNo);
            p[11] = new SqlParameter("@remarks", m.Remarks);
            p[12] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            p[13] = new SqlParameter("@employeeTypeId", m.EmployeeTypeId);
            p[14] = new SqlParameter("@motivationAllowanceEnabled", m.MotivationAllowanceEnabled);
            p[15] = new SqlParameter("@otEnabled", m.OTEnabled);
            p[16] = new SqlParameter("@oneTimeAttendance", m.OneTimeAttendance);
            p[17] = new SqlParameter("@shift", m.Shift.ConvertToJSON());
            p[18] = new SqlParameter("@isSummerWinterLeaveApplied", m.IsSummerWinterLeaveApplied);
            //var p = m.PrepareSQLParameters();
            //p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeOffice_Save", p);

            //return this.GetEmployee((int)result.Response);
            //return this.GetEmployeeOffice((int)result.Response);
            return result;

        }
        #endregion

        #region Employee Education
        public object GetEmployeeEducation(int employeeId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeEducation_Get", p);
            return result;
        }

        public object PostEmployeeEducation(EmployeeEducation model)
        {
            var p = model.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeEducation_Save", p);
            return result;
        }

        public object DeleteEmployeeEducation(int id)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@Id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteScalar(CommandType.Text, "Update EmployeeEducation Set Status = 2, ModifiedBy = @userId, ModifiedDate = GetDate() where Id = @Id", p);
        }

        #endregion

        #region Employee Training
        public object GetEmployeeTraining(int employeeId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeTraining_Get", p);
            return result;
        }

        public object PostEmployeeTraining(EmployeeTraining model, DateTime? dateFrom, DateTime? dateTo)
        {
            var p = model.PrepareSQLParameters();
            p.Add(new SqlParameter("@dateFrom", dateFrom));
            p.Add(new SqlParameter("@dateTo", dateTo));
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeTraining_Save", p);
            return result;
        }

        public object DeleteEmployeeTraining(int id)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@Id", id); 
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteScalar(CommandType.Text, "Update EmployeeTraining  Set Status = 2, ModifiedBy = @userId, ModifiedDate = GetDate() where Id = @Id", p);
        }

        #endregion

        #region Employee Family
        public object GetEmployeeFamily(int employeeId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@employeeId", employeeId);
            var list = db.ExecuteScalar(System.Data.CommandType.StoredProcedure, "sp_EmployeeFamily_Get", p);
            return list;
        }

        public object PostEmployeeFamily(EmployeeFamily m, DateTime? Dob)
        {
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@dateOfBirth", Dob)); 
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            if (!m.QualificationId.HasValue)
            {
                p.Add(new SqlParameter("@qualificationId", DBNull.Value));
            }
            else
            {
                p.Add(new SqlParameter("@qualificationId", m.QualificationId));
            }
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeFamily_Save", p);
            return result;

        }

        public object DeleteEmployeeFamily(int id)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@Id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteScalar(CommandType.Text, "Update EmployeeFamily Set Status = 2, ModifiedBy = @userId, ModifiedDate = GetDate()  where Id = @Id", p);
        }
        #endregion

        #region Employee Document
        public object GetEmployeeDocument(int employeeId, int? id)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@EmployeeId", employeeId);
            p[1] = new SqlParameter("@id", id);
            var list = db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeDocument_Get", p);
            return list;
        }

        public DbResponse PostEmployeeDocument(EmployeeDocument m)
        {
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeDocument_Save", p);
        }

        public object DeleteEmployeeDocument(int id)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@Id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteScalar(CommandType.Text, "Update EmployeeDocument Set Status = 2, ModifiedBy = @userId, ModifiedDate = GetDate() where Id = @Id", p);
        }

        public string GetDocumentName(int id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@Id", id);
            var a = db.ExecuteScalar(CommandType.Text, "select FileName from EmployeeDocument where Id=@id ", p);
            return a.HasError ? null : a.Response.ToString();
        }
        #endregion

        #region Employee leave
        public object GetEmployeeLeave(int employeeId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@employeeId", employeeId);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeLeave_Get", p);
        }

        public object PostEmployeeLeave(List<EmployeeLeave> empl, int employeeId)
        {
            var _empl = empl.ConvertToJSON();
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@details", _empl);
            p[1] = new SqlParameter("@employeeId", employeeId); 
            p[2] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeLeave_Save", p);
            return result;
        }
        #endregion

        #region Employee Event
        public object GetEvent(int employeeId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@employeeId", employeeId);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Event_Get", p);
        }
        public object GetTransfer(int employeeId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@employeeId", employeeId);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Transfer_Get", p);
        }
        public object GetEmployeeEvent(int employeeId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@employeeId", employeeId);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeEvent_Get", p);
        }
        public object PostEmployeeEvent(EmployeeOffice m, DateTime? decisionDate, DateTime? serviceDate)
        {
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@decisionDate", decisionDate));
            p.Add(new SqlParameter("@serviceDate", serviceDate));
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeEvent_Save", p);
            return result;
        }

        public object PostEmployeeReactivate(int employeeId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeReactivate", p);
            return result;
        }

        public object DeleteEmployeeEvent(int id)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@deletedBy", sessiondata.CurrentUser.Id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeEvent_Delete", p);
        }
        #endregion

        #region Employee Ramana
        public object GetEmployeeRamana(int employeeId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@employeeId", employeeId);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeRamana_Get", p);
        }
        public object PostEmployeeRamana(EmployeeRamana m, DateTime? ramanaDate, DateTime? salaryAllowanceDate, DateTime? providentFundDeductionDate, DateTime? termInsuranceDeductionDate, DateTime? patraDate)
        {
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@ramanaDate", ramanaDate));
            p.Add(new SqlParameter("@salaryAllowanceDate", salaryAllowanceDate));
            p.Add(new SqlParameter("@providentFundDeductionDate", providentFundDeductionDate));
            p.Add(new SqlParameter("@termInsuranceDeductionDate", termInsuranceDeductionDate));
            p.Add(new SqlParameter("@patraDate", patraDate));
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeRamana_Save", p);
            return result;
        }

        public object GetPrintEmployeeRamana(int id, DateTime? _serviceDate)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@employeeId", id);
            p[1] = new SqlParameter("@serviceDate", _serviceDate);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_PrintEmployeeRamana", p);
            return result;
        }
        #endregion
        #endregion

        #region Role
        public object GetRole(int? id = null)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Role_Get", p);
        }
        #endregion

        #region User Management
        public DbResponse GrantAndRevoke(EModule module, int[] id)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@module", module.ToString());
            p[1] = new SqlParameter("@id", id.ConvertToJSON());
            var result = db.ExecuteNonQuery(CommandType.StoredProcedure, "sp_User_save", p);
            return result;
        }

        public object GetPermission(int? userId)
        {
            var p = new List<SqlParameter>()
            {
                new SqlParameter("userId",userId)
            };

            string q;
            if (!userId.HasValue)
            {
                q = "Select(Select * from Permission order by DisplayOrder For Json Path) as [Data]";
                p[0].Value = DBNull.Value;
            }
            else
            {
                q = @"Select(Select p.Id, p.Name 
	                    From UserPermission up 
	                    Inner Join Permission p on up.permissionId = p.Id and up.UserId = @userId 
	                    order by DisplayOrder
	                    For Json Path) as [Data]";
            }
            return db.ExecuteScalar(CommandType.Text, q, p);
        }

        public object SavePermission(int userId, int permissionId, bool isSelected)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@userId", userId);
            p[1] = new SqlParameter("@permissionId", permissionId);
            p[2] = new SqlParameter("@isSelected", isSelected);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_UserPermission_save", p);
        }

        public DbResponse DeletePermission(int id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteNonQuery(CommandType.Text, "Delete From UserPermission Where UserId = @id", p);

        }
        #endregion

        #region VisitType
        public object GetVisitType(int? id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_VisitType_Get", p);
        }

        public object PostVisitType(VisitType m)
        {
            var result = new DbResponse();
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            if (db.ExecuteDataTable(CommandType.Text, "Select 1 from VisitType Where Id <> @id and Name = @name and Status='1'", p).Rows.Count > 0)
            {
                result.HasError = true;
                result.Message = "Dublicate Visit Type.";
                result.Key = "Name";
                return result;
            }
            result = db.ExecuteScalar(System.Data.CommandType.StoredProcedure, "sp_VisitType_Save", p);

            return result.HasError ? result : this.GetVisitType((int)result.Response);
        }

        public object DeleteVisitType(int id)
        {

            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            p[2] = new SqlParameter("@date", DateTime.Now);
            return db.ExecuteNonQuery(CommandType.Text, "Update VisitType set Status = '2', ModifiedBy = @userId, ModifiedDate = @date where id = @id;", p);
        }
        #endregion

        #region LeaveType
        public object GetLeaveType(int? id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_LeaveType_Get", p);
        }


        public object PostLeaveType(LeaveType m)
        {
            var result = new DbResponse();
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            if (db.ExecuteDataTable(CommandType.Text, "Select * from LeaveType Where Id <> @id and Name = @name and Status='1'", p).Rows.Count > 0)
            {
                result.HasError = true;
                result.Message = "Dublicate Leave Type.";
                result.Key = "Name";
                return result;
            }
            result = db.ExecuteScalar(System.Data.CommandType.StoredProcedure, "sp_LeaveType_Save", p);

            return result.HasError ? result : this.GetLeaveType((int)result.Response);
        }

        public object DeleteLeaveType(int id)
        {

            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            p[2] = new SqlParameter("@date", DateTime.Now);
            return db.ExecuteNonQuery(CommandType.Text, "Update LeaveType set Status = '2', ModifiedBy = @userId, ModifiedDate = @date where id = @id;", p);
        }

        #endregion

        #region Fiscal Year    
        public DbResponse GetFiscalYear(int? id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_FiscalYear_Get", p);
        }

        public object PostFiscalYear(FiscalYear m, DateTime? start, DateTime? end)
        {
            var result = new DbResponse();
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@start", start));
            p.Add(new SqlParameter("@end", end));
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            if (db.ExecuteDataTable(CommandType.Text, "Select * from FiscalYear Where Id<> @id and Name = @name and status = 1", p).Rows.Count > 0)
            {
                result.HasError = true;
                result.Message = "Dublicate Fiscal Year";
                result.Key = "Name";
                return result;
            }
            result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_FiscalYear_Save", p);
            return result.HasError ? result : this.GetFiscalYear((int)result.Response);
        }

        public object DeleteFiscalyear(int id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            p[2] = new SqlParameter("@modifiedDate", DateTime.Now);
            return db.ExecuteNonQuery(CommandType.Text, "Update FiscalYear set Status = '2', ModifiedDate = @modifiedDate, ModifiedBy =  @userId where id = @id;", p);
        }
        #endregion

        #region Office

        //public object GetOffice(int? id)
        //{
        //    var p = new SqlParameter[2];
        //    p[0] = new SqlParameter("@id", id);
        //    p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
        //    return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Office_Get", p);
        //}
        public object GetOffice(int? id, DateTime? datefrom, DateTime? dateto)
        {
            var p = new SqlParameter[4];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            p[2] = new SqlParameter("@dateFrom", datefrom);
            p[3] = new SqlParameter("@dateTo", dateto);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Office_Get", p);
        }
        public object GetOfficeAccProvince(int[] pId)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@provinceId", pId.ConvertToJSON());
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_GetOfficeAccProvince", p);
        }
        public object GetDutyRosterOffice()
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_GetDutyRosterOffice", p);
        }

        public DbResponse PostOffice(Office m)
        {
            var result = new DbResponse();
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@shift", m.shift.ConvertToJSON()));
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            if (db.ExecuteDataTable(CommandType.Text, "Select * from [dbo].[Office] Where Id <> @id and Name = @name and Status='1'", p).Rows.Count > 0)
            {
                result.HasError = true;
                result.Message = "Duplicate Office name.";
                result.Key = "Name";
                return result;
            }

            result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_Office_Save", p);
            return result;
        }
        public DbResponse PostOfficeDepartLink(Office m)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", m.Id);
            p[1] = new SqlParameter("@departments", m.Departments.ConvertToJSON());
            p[2] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            
            return db.ExecuteNonQuery(CommandType.Text, "Update office set Departments=@departments, ModifiedBy=@userId, ModifiedDate=getdate() where id=@id", p);
        }
        public object DeleteOffice(int id)
        {

            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            p[2] = new SqlParameter("@date", DateTime.Now);
            return db.ExecuteNonQuery(CommandType.Text, "Update Office set Status = '2', ModifiedBy = @userId, ModifiedDate = @date where id = @id;", p);
        }
        #endregion

        #region OfficeDevice
        public object GetOfficeDevice(int? id = null)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            var rs= db.ExecuteScalar(CommandType.StoredProcedure, "sp_OfficeDevice_Get", p);
            return rs;
        }
        public object GetOfficeDeviceAccOffice(int officeId )
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@officeId", officeId);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_OfficeDeviceAccOffice_Get", p);
        }
        public object GetOfficeDeviceForAPI()
        {
            string sql = @"SELECT(
	                            SELECT	   
		                            D.Id,
		                            O.Id AS OfficeId,
		                            O.[Name] AS OfficeName,
		                            D.[Status],
		                            D.DeviceType,
		                            D.LicenseNo,
		                            D.DeviceSerialNo,
		                            D.DeviceIp,
		                            D.[Port],
		                            D.LastImportDateTime,
		                            D.DisplayOrder
	                            FROM [dbo].[Device] AS D
	                             INNER JOIN [dbo].[Office] AS O ON O.Id = D.OfficeId 
	                            WHERE D.[Status] = 1
		                            ORDER BY D.DisplayOrder
	                             FOR JSON PATH, INCLUDE_NULL_VALUES) AS [Data]";
            return db.ExecuteScalar(CommandType.Text, sql);
        }
        public object PostOfficeDevice(Device m)
        {
            var result = new DbResponse();
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_OfficeDevice_Save", p);
            return result.HasError ? result : this.GetOfficeDevice((int)result.Response);
        }

        public object DeleteOfficeDevice(int id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            p[2] = new SqlParameter("@date", DateTime.Now);
            return db.ExecuteNonQuery(CommandType.Text, "Update Device set Status = '2', ModifiedBy = @userId, ModifiedDate = @date where id = @id;", p);
        }
        #endregion

        public object ChangeUsername(int id, string username)
        {
            var result = new DbResponse();
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@username", username);
            p[2] = new SqlParameter("@createdBy", sessiondata.CurrentUser.Id);
            if (db.ExecuteDataTable(CommandType.Text, "Select * from [User] where UserName = @username ", p).Rows.Count > 0)
            {
                result.HasError = true;
                result.Message = "Username Already Exist.";
                result.Key = "Username";
                return result;
            }
            //var q = @"declare @old as nvarchar(100) 
            //select @old=UserName from system.dbo.[User] where id=@id;
            //update [System].dbo.[User] set UserName = @username  where Id=@id;
            //update [User] set UserName = @username  where Id=@id;
            //Insert system.dbo.UserDataChangeLog([Key], Old, New, UserId)
            //values('Username', @old, @username, @createdBy)";
            var q = @"declare @old as nvarchar(100) 
					select @old=UserName from dbo.[User] where id=@id;
					update dbo.[User] set UserName = @username  where Id=@id;
					update [User] set UserName = @username  where Id=@id;
					Insert dbo.UserDataChangeLog([Key], Old, New, UserId)
					values('Username', @old, @username, @createdBy)";
            result = db.ExecuteScalar(CommandType.Text, q, p);
            return result;
        }

        public object GetAuthorizedOffice(int id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "usp_AuthoriseOffice_Get", p);
        }
        
        public object ChangeAuthorizedOffice(int id, List<int> authorizedOffice)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@authorizedOffice", authorizedOffice.ConvertToJSON());
            return db.ExecuteScalar(CommandType.StoredProcedure, "usp_AuthoriseOffice_Save", p);
        }

        public object GetRecommenderApproverList(bool allApprover)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            p[1] = new SqlParameter("@officeId", sessiondata.CurrentUser.OfficeId);
            p[2] = new SqlParameter("@allApprover", allApprover);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Recommender_Approver_Employee_Get", p);
        }

        public object CountEmployeeLeaveVisitAtt(DateTime? eFromDate, DateTime? eToDate, DateTime? eDate, int? employeeId, int? laId, int? vaId, int? fgId,
                bool laHalfDay, bool laReq, bool vaReq)
        {
            var p = new SqlParameter[10];
            p[0] = new SqlParameter("@dateFrom", eFromDate);
            p[1] = new SqlParameter("@dateTo", eToDate);
            p[2] = new SqlParameter("@date", eDate);
            p[3] = new SqlParameter("@employeeId", employeeId);
            p[4] = new SqlParameter("@laId", laId);
            p[5] = new SqlParameter("@vaId", vaId);
            p[6] = new SqlParameter("@fgId", fgId);
            p[7] = new SqlParameter("@laHalfDay", laHalfDay);
            p[8] = new SqlParameter("@laReq", laReq);
            p[9] = new SqlParameter("@vaReq", vaReq);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_CountEmp_Leave_Visit_Att", p);
            return result;
        }

        public object LoadAllEmployeeDropdown(DateTime? eFromDate, DateTime? eToDate, int officeId, int departmentId, int serviceTypeId, int levelId, int designationId, int employeeid = 0)
        {
            var p = new SqlParameter[8];
            p[0] = new SqlParameter("@dateFrom", eFromDate);
            p[1] = new SqlParameter("@dateTo", eToDate);
            p[2] = new SqlParameter("@officeId", officeId);
            p[3] = new SqlParameter("@departmentId", departmentId);
            p[4] = new SqlParameter("@serviceTypeId", serviceTypeId);
            p[5] = new SqlParameter("@levelId", levelId);
            p[6] = new SqlParameter("@designationId", designationId);
            p[7] = new SqlParameter("@employeeid", employeeid);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_LoadAllEmployeeDropdown", p);
            return (result);
        }
        
        public object LoadEmployeeDropdown(DateTime? eFromDate, DateTime? eToDate, int officeId, int departmentId, int serviceTypeId, int levelId, int designationId, int employeeid = 0, bool showAllEmployee = false)
        {
            var p = new SqlParameter[9];
            p[0] = new SqlParameter("@dateFrom", eFromDate);
            p[1] = new SqlParameter("@dateTo", eToDate);
            p[2] = new SqlParameter("@officeId", officeId);
            p[3] = new SqlParameter("@departmentId", departmentId);
            p[4] = new SqlParameter("@serviceTypeId", serviceTypeId);
            p[5] = new SqlParameter("@levelId", levelId);
            p[6] = new SqlParameter("@designationId", designationId);
            p[7] = new SqlParameter("@employeeid", employeeid);
            p[8] = new SqlParameter("@showAllEmployee", showAllEmployee);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_LoadEmployeeDropdown", p);
            return (result);
        }

        public object LoadDutyRosterEmployeeDropdown(DateTime? eFromDate, DateTime? eToDate, int officeId, int departmentId, int serviceTypeId, int levelId, int designationId, int employeeid = 0)
        {
            var p = new SqlParameter[8];
            p[0] = new SqlParameter("@dateFrom", eFromDate);
            p[1] = new SqlParameter("@dateTo", eToDate);
            p[2] = new SqlParameter("@officeId", officeId);
            p[3] = new SqlParameter("@departmentId", departmentId);
            p[4] = new SqlParameter("@serviceTypeId", serviceTypeId);
            p[5] = new SqlParameter("@levelId", levelId);
            p[6] = new SqlParameter("@designationId", designationId);
            p[7] = new SqlParameter("@employeeid", employeeid);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_LoadDutyRosterEmployeeDropdown", p);
            return (result);
        }
        //sp_LoadDutyRosterEmployeeDropdown

         #region Leave Application        
        public object GetEmployeeLeaveApplication(int id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@employeeId", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_LeaveInformation_Employee", p);
        }

        public object GetLeaveApplication(int? id, int? officeId, int page = 1)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@officeId", officeId);
            p[2] = new SqlParameter("@page", page);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_LeaveInformation_Get", p);
        }

        public object LoadLeaveBalance(int LeaveTypeId, int EmployeeId, int LeaveAppId)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@leaveTypeId", LeaveTypeId);
            p[1] = new SqlParameter("@employeeId", EmployeeId);
            p[2] = new SqlParameter("@leaveAppId", LeaveAppId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_LeaveBalance_Employee", p);
            return result;
        }
        public object LoadLeaveBalanceLastYear(int LeaveTypeId, int EmployeeId, int LeaveAppId)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@leaveTypeId", LeaveTypeId);
            p[1] = new SqlParameter("@employeeId", EmployeeId);
            p[2] = new SqlParameter("@leaveAppId", LeaveAppId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_LeaveBalancePrevYear_Employee", p);
            return result;
        }
        public object LeaveAppliedByEmployee(DateTime? DateFrom, DateTime? DateTo, int LeaveTypeId, bool? IsHalfDay, int EmployeeId)
        {
            var p = new SqlParameter[5];
            p[0] = new SqlParameter("@dateFrom", DateFrom);
            p[1] = new SqlParameter("@dateTo", DateTo);
            p[2] = new SqlParameter("@isHalfDay", IsHalfDay);
            p[3] = new SqlParameter("@leaveTypeId", LeaveTypeId);
            p[4] = new SqlParameter("@employeeId", EmployeeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_LeaveApplied_ByEmployee", p);
            return result;
        }

        public object PostLeaveApplication(LeaveApplication model, DateTime? dateFrom, DateTime? dateTo, DateTime? approvedDate,
             int Holidays, int Weekoffdays)
        {
            var p = model.PrepareSQLParameters();
            p.Add(new SqlParameter("@dateFrom", dateFrom));
            p.Add(new SqlParameter("@dateTo", dateTo));
            p.Add(new SqlParameter("@approvedDate", approvedDate));
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            p.Add(new SqlParameter("@totalHolidays", Holidays));
            p.Add(new SqlParameter("@totalWeekoffdays", Weekoffdays));
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_LeaveInformation_Save", p);
            return result.HasError ? result : this.GetLeaveApplication((int)result.Response, null);

        }
        public object PostLeaveApplicationPrevYear(LeaveApplication model, DateTime? dateFrom, DateTime? dateTo, DateTime? approvedDate,
     int Holidays, int Weekoffdays, int RemainingLeaveCurrent)
        {
            var p = model.PrepareSQLParameters();
            p.Add(new SqlParameter("@dateFrom", dateFrom));
            p.Add(new SqlParameter("@dateTo", dateTo));
            p.Add(new SqlParameter("@approvedDate", approvedDate));
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            p.Add(new SqlParameter("@totalHolidays", Holidays));
            p.Add(new SqlParameter("@totalWeekoffdays", Weekoffdays));
            p.Add(new SqlParameter("@RemainingLeaveCurrent", RemainingLeaveCurrent));
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_LeaveInformation_SavePrevyear", p);
            return result.HasError ? result : this.GetLeaveApplication((int)result.Response, null);

        }

        public object DeleteLeaveApplication(int Id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", Id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            p[2] = new SqlParameter("@date", DateTime.Now);
            var result = @"Update LeaveApplication set Status = '2', ModifiedBy = @userId, ModifiedDate = @date where id = @id;" +
                            "Update Notification set status = 2 Where LAId = @id;";
            return db.ExecuteNonQuery(CommandType.Text, result, p);
            //return db.ExecuteNonQuery(CommandType.Text, "Update LeaveApplication set Status = '2', ModifiedBy = @userId, ModifiedDate = @date where id = @id;", p);
        }

        public object GetPrintLeave(int LaId, DateTime? DateFrom, DateTime? DateTo, int EmployeeId, int LeaveTypeId, int OfficeId)
        {
            var p = new SqlParameter[6];
            p[0] = new SqlParameter("@laId", LaId);
            p[1] = new SqlParameter("@fromdate", DateFrom);
            p[2] = new SqlParameter("@todate", DateTo);
            p[3] = new SqlParameter("@_employeeId", EmployeeId);
            p[4] = new SqlParameter("@_leavetypeId", LeaveTypeId);
            p[5] = new SqlParameter("@_officeId", OfficeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "[sp_PrintLeaveApplication]", p);
            return result;

        }
        #endregion

        #region Visit Application

        public object GetEmployeeVisitApplication(int id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@employeeId", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_VisitInformation_Employee", p);
        }

        public object GetVisitApplication(int? id, int? officeId, int page = 1)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("id", id);
            p[1] = new SqlParameter("@officeId", officeId);
            p[2] = new SqlParameter("@page", page);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_VisitInformation_Get", p);
            return result;
        }

        public object PostVisitApplication(VisitApplication model, DateTime? dateFrom, DateTime? dateTo, DateTime? approvedDate)
        {
            var p = model.PrepareSQLParameters();
            p.Add(new SqlParameter("@dateFrom", dateFrom));
            p.Add(new SqlParameter("@dateTo", dateTo));
            p.Add(new SqlParameter("@approvedDate", approvedDate));
            p.Add(new SqlParameter("@visitVehicle", model.VisitVehicle.ConvertToJSON()));
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_VisitInformation_Save", p);
            return result.HasError ? result : this.GetVisitApplication((int)result.Response, null);
        }

        public object DeleteVisitapplication(int Id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@Id", Id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            p[2] = new SqlParameter("@date", DateTime.Now);
            //return db.ExecuteNonQuery(CommandType.Text, "Update VisitApplication set Status = '2', ModifiedBy = @userId, ModifiedDate = @date where id = @id;", p);
            var result = @"Update VisitApplication set Status = '2', ModifiedBy = @userId, ModifiedDate = @date where id = @id;" +
                                "IF EXISTS(SELECT Id FROM [dbo].[Notification] Where VAId = @id) BEGIN Update Notification set status = 2 Where VAId = @id END;" +
                                "IF EXISTS(SELECT Id FROM [dbo].[WorkingDeviceData] WHERE VAId = @id) BEGIN DELETE FROM [dbo].[WorkingDeviceData] WHERE VAId = @id END;";
            return db.ExecuteNonQuery(CommandType.Text, result, p);
        }

        public Object GetPrintVisit(int Id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", Id);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_PrintVisitApplication", p);
            return result;
        }
        #endregion

        #region Field Application
        public object GetEmployeeFieldApplication(int Id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@employeeId", Id);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_FieldInformation_Employee", p);
            return result;
        }

        public object GetFieldApplication(int? id, int? officeId, int page = 1)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("id", id);
            p[1] = new SqlParameter("@officeId", officeId);
            p[2] = new SqlParameter("@page", page);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_FieldInformation_Get", p);
            return result;
        }

        public object PostFieldApplication(FieldApplication model, DateTime? fieldDate, DateTime? approvedDate)
        {
            var p = model.PrepareSQLParameters();
            p.Add(new SqlParameter("@fieldDate", fieldDate));
            p.Add(new SqlParameter("@approvedDate", approvedDate));
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_FieldInformation_Save", p);
            return result;
        }

        public object DeleteFieldapplication(int id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            p[2] = new SqlParameter("@date", DateTime.Now);
            var result = @"Update FieldApplication set Status = '2', ModifiedBy = @userId, ModifiedDate = @date where id = @id;" +
                            "IF EXISTS(SELECT Id FROM [dbo].[Notification] Where FAId = @id) BEGIN Update [dbo].[Notification] set status = 2 Where FAId = @id END;" +
                            "IF EXISTS(SELECT Id FROM [dbo].[WorkingDeviceData] WHERE FAId = @id) BEGIN DELETE FROM [dbo].[WorkingDeviceData] WHERE FAId = @id END;";
            var r = db.ExecuteNonQuery(CommandType.Text, result, p);
            return r;

        }
        #endregion

        #region All Shift Setup

        #region Shift
        public object GetShift(int? id = null)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Shift_Get", p);
        }

        public object PostShift(Shift m)
        {
            var result = new DbResponse();
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            if (db.ExecuteDataTable(CommandType.Text, "Select * from Shift Where Id <> @id and Name = @name and Status='1'", p).Rows.Count > 0)
            {
                result.HasError = true;
                result.Message = "Duplicate shift name.";
                result.Key = "Name";
                return result;
            }

            result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_Shift_save", p);
            return result.HasError ? result : this.GetShift((int)result.Response);
        }

        public object DeleteShift(int id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            p[2] = new SqlParameter("@date", DateTime.Now);
            return db.ExecuteNonQuery(CommandType.Text, "Update Shift set Status = '2', ModifiedBy = @userId, ModifiedDate = @date where id = @id;", p);
        }
        #endregion

        #region Yearly Shift
        public object GetYearlyShift(int? id = null)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_YearlyShift_get", p);
        }

        public object PostYearlyShift(YearlyShift m, DateTime? start, DateTime? end)
        {
            var result = new DbResponse();
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@start", start));
            p.Add(new SqlParameter("@end", end));
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            //if(db.ExecuteDataTable(CommandType.Text, "Select * from YearlyShift Where Id <> @id and Name = @name and Status = '1'",p).Rows.Count > 0)
            //{
            //    result.HasError = true;
            //    result.Message = "Dublicate Yearly Shift";
            //    result.Key = "Name";
            //    return result;
            //}
            result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_YearlyShift_save", p);
            return result.HasError ? result : this.GetYearlyShift((int)result.Response);
        }

        public object DeleteYearlyShift(int Id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", Id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            p[2] = new SqlParameter("@date", DateTime.Now);
            return db.ExecuteNonQuery(CommandType.Text, "Update YearlyShift set Status = '2', ModifiedBy = @userId, ModifiedDate = @date where id = @id;", p);
        }
        #endregion

        #region Shift Time
        public object GetShiftTime(int? ShiftId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@shiftId", ShiftId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_ShiftTime_get", p);
            return result;
        }
        public object PostShiftTime(List<ShiftTime> m, int ShiftId)
        {
            var result = new DbResponse();
            var p = new List<SqlParameter>();
            p.Add(new SqlParameter("@data", JsonConvert.SerializeObject(m)));
            p.Add(new SqlParameter("@shiftId", ShiftId));
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_ShiftTime_save", p);
            return result;
        }
        #endregion

        #region Duty Roster Shift
        public object GetDutyRosterShift(int? id = null)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_ShiftDutyRoster_Get", p);
        }
        public object CreateDutyRosterShift(ShiftDutyRoster model)
        {
            var result = new DbResponse();
            var p = model.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_ShiftDutyRoster_Save", p);
            return result.HasError ? result : this.GetDutyRosterShift((int)result.Response);
        }
        public object DeleteDutyRosterShift(int id)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteNonQuery(CommandType.Text, "Update ShiftDutyRoster set Status = '2', ModifiedBy = @userId, ModifiedDate = GetDate() where id = @id;", p);
        }
        #endregion

        #endregion

        #region ForgetEntry Application
        public object GetEmployeeForgetEntryApplication(int id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@employeeId", id);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_ForgetEntryInformation_Employee", p);
            return result;
        }
        public object GetForgetEntryApplication(int? id, int? officeId, int? departmentId, int page = 1)
        {
            var p = new SqlParameter[4];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@OfficeId", officeId);
            p[2] = new SqlParameter("@DepartmentId", departmentId);
            p[3] = new SqlParameter("@page", page);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_ForgetEntryInformation_Get", p);
            return result;
        }
        public object PostForgetEntryApplication(ForgetEntryApplication model, DateTime? _forgotDate, DateTime? _approvedDate)
        {
            var p = model.PrepareSQLParameters();
            p.Add(new SqlParameter("@forgotDate", _forgotDate));
            p.Add(new SqlParameter("@approvedDate", _approvedDate));
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            //var res = db.ExecuteScalar(CommandType.StoredProcedure, "sp_ForgetEntryInformation_Save", p);
            var res = db.ExecuteScalar(CommandType.StoredProcedure, "sp_ForgetEntryInformation_Save", p);
            if (res.HasError)
                return res;
            else
                return this.GetForgetEntryApplication((int)res.Response, null, null);
        }
        public object DeleteForgetEntryApplication(int Id)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@id", Id);
            p[1] = new SqlParameter("@userid", sessiondata.CurrentUser.Id);

            var result = @"Update ForgetEntryApplication set Status = '2', ModifiedBy = @userid where id = @id;";
            db.ExecuteNonQuery(CommandType.Text, result, p);

            var result2 = @"Update Notification set status = 2 Where FEId = @id;" +
                          "Delete From WorkingDeviceData where FEID = @id";

            return db.ExecuteNonQuery(CommandType.Text, result2, p);
            //return db.ExecuteNonQuery(CommandType.Text, "Update ForgetEntry set Status = '2' where id = @Id;", p);
        }

        public object GetBulkForgetEntryApplication(DateTime? _date, int officeId, int employeeId)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@date", _date);
            p[1] = new SqlParameter("@officeId", officeId);
            p[2] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_BulkForgetEntry_Get", p);
            return result;
        }
        
        #endregion

        #region Announcement/Notice
        public object GetEmployeeAnnouncementNotice(int id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@employeeId", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_AnnouncementNotice_Employee", p);
        }
        public object GetAnnouncementNotice(int? id, int page = 1)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@page", page);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_AnnouncementNotice_get", p);
            return result;
        }

        public object PostAnnouncementAndNoice(AnnouncementAndNotice model)
        {
            var p = model.PrepareSQLParameters();
            p.Add(new SqlParameter("@officeId", model.OfficeId.ConvertToJSON()));
            p.Add(new SqlParameter("@employeeId", model.EmployeeId.ConvertToJSON()));
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_AnnouncementNotice_post", p);
            return result;
        }

        public object DeleteAnnouncementNotice(int id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            p[2] = new SqlParameter("@date", DateTime.Now);
            var result = @"Update AnnouncementAndNotice set Status = '2', ModifiedBy = @userId, ModifiedDate = @date where id = @id";
            return db.ExecuteNonQuery(CommandType.Text, result, p);
        }
        #endregion

        #region Thought
        public object GetThought(int? id, int page = 1)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@page", page);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_Thought_get", p);
            return result;
        }

        public object PostThought(Thought model)
        {
            var p = model.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_Thought_post", p);
            return result;
        }

        public object DeleteThought(int id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            p[2] = new SqlParameter("@date", DateTime.Now);
            var result = @"Update Thought set Status = '2', ModifiedBy = @userId, ModifiedDate = @date where id = @id";
            return db.ExecuteNonQuery(CommandType.Text, result, p);

        }
        #endregion

        #region Notification
        public object GetNotificationCount(int userId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@userId", userId);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Notification_Count_Get", p);
        }
        public object GetUnreadNotification(int userId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@userId", userId);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Notification_Unread_Get", p);
        }
        public object GetDetailNotification(int userId, int? nId, DateTime? fromDate, DateTime? toDate)
        {
            var p = new SqlParameter[4];
            p[0] = new SqlParameter("@userId", userId);
            p[1] = new SqlParameter("@nId", nId);
            p[2] = new SqlParameter("@fromDate", fromDate);
            p[3] = new SqlParameter("@toDate", toDate);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_Notification_Detail_Get", p);
        }
        public object SaveApplicationRequest(int id, int status, int? approvedBy, DateTime approvedDate, string remarks)
        {
            var p = new SqlParameter[5];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@notificationStatus", status);
            p[2] = new SqlParameter("@approvedById", approvedBy);
            p[3] = new SqlParameter("@remarks", remarks);
            p[4] = new SqlParameter("@approvedDate", approvedDate);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_Notification_ApplicationRequest_Save", p);
            return result;
        }

        public object saveLeaveApplicationRequest(int id , int status, string remarks, int userId)
        {
            var p = new SqlParameter[4];
            p[0] = new SqlParameter("@id",id);
            p[1] = new SqlParameter("@status", status);
            p[2] = new SqlParameter("@remarks", remarks);
            p[3] = new SqlParameter("@userId", userId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_UpdateLeaveStatus", p);
            return result;
        }

        public object SaveapplicationrequestMultiple(int[] id, int status, int? approvedBy, DateTime approvedDate,  string remarks)
        {
            var idMultiple = string.Join(",", id);
            var p = new SqlParameter[6];
            p[0] = new SqlParameter("@idMultiple", idMultiple);
            p[1] = new SqlParameter("@notificationStatus", status);
            p[2] = new SqlParameter("@approvedById", approvedBy);
            p[3] = new SqlParameter("@approvedDate", approvedDate);
            p[4] = new SqlParameter("@remarks", remarks);
            p[5] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_Notification_ApplicationRequestMultiple_Save", p);
            return result;
        }
        #endregion

        #region SMS

        #region SMS Setting
        public object GetSMSSetting()
        {
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_SmsSetting_Get");
            return result;
        }

        public object PostSMSSetting(SmsSetting model)
        {
            var p = model.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_SmsSetting_Save", p);
            return result;
        }

        public List<MobileNumberForSMS> GetSMSGroupMemberContact(int gId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@gid", gId);
            return db.ExecuteDataTable(CommandType.StoredProcedure, "sp_SmsGroupMemberContact_Get", p).TransformToList<MobileNumberForSMS>().ToList();
        }

        //GetSMSConfig
        public SmsSetting GetSMSConfig()
        {
            var q = "Select UserName,Password,URL,[From],Token,ParameterTemplate from [dbo].[SmsSetting] where status = 1";
            var dt = db.ExecuteDataTable(CommandType.Text, q);
            return dt.TransformToObject<SmsSetting>();
        }
        #endregion

        #region SMS Group
        public object GetSMSGroup(int? id = null)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_SmsGroup_Get", p);
        }

        public object PostSMSGroup(SmsGroup m)
        {
            var result = new DbResponse();
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            if (db.ExecuteDataTable(CommandType.Text, "Select * from SmsGroup where Id <> @id and Name=@name  and Status='1'", p).Rows.Count > 0)
            {
                result.HasError = true;
                result.Message = "Duplicate SmsGroup name.";
                result.Key = "Name";
                return result;
            }
            result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_SmsGroup_Save", p);
            return result.HasError ? result : this.GetSMSGroup((int)result.Response);
        }

        public DbResponse DeleteSMSGroup(int id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@modifiedDate", DateTime.Now);
            p[2] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteNonQuery(CommandType.Text, "Update SmsGroup set Status = '2', ModifiedDate = @modifiedDate, ModifiedBy = @userId where id = @id;", p);
        }
        #endregion

        #region SMS Group Member
        public object GetSMSGroupMember(int? id = null)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_SmsGroupMember_Get", p);
        }

        public object PostSMSGroupMember(SmsGroupMember m)
        {
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            p.Add(new SqlParameter("@employeeid", m.EmployeeId.ConvertToJSON()));
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_SmsGroupMember_Save", p);
            return result;
        }

        public DbResponse DeleteSMSGroupMember(int id)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteNonQuery(CommandType.Text, "Update SmsGroupMember set status = 2, ModifiedBy = @userId, ModifiedDate = GetDate() where id = @id;", p);
        }
        #endregion

        #endregion

        #region Import Office Device Data
        public object GetOfficeDeviceData(int OfficeId, int? DeviceTypeId)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@officeId", OfficeId);
            p[1] = new SqlParameter("@deviceTypeId", DeviceTypeId);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_GetOfficeDeviceData", p);
        }

        #endregion

        #region Backup Database
        public object GetBackup()
        {
            var result = new DbResponse();
            var timeName = $"{DateTime.Now.ToString("-dd-MM-yyyy-HH-mm-ss")}";
            var fileName = db.ConnectionString.Split(';').FirstOrDefault(x => x.StartsWith("database")).Split('=')[1];
            var givenpath = db.ExecuteDataTable(CommandType.Text, "Select BackupLocation from [dbo].[GeneralSetting]");
            if (givenpath.Rows[0]["BackupLocation"] == DBNull.Value || string.IsNullOrEmpty(givenpath.Rows[0]["BackupLocation"].ToString()))
            {
                result.HasError = true;
                result.Message = "Backup location not found!";
                result.Key = "BackupLocation";
                return result;
            }
            var backupPath = givenpath.Rows[0]["BackupLocation"] + $"\\{fileName + timeName}.bak";

            result = db.ExecuteNonQuery(CommandType.Text, "Backup Database " + fileName + " to Disk = '" + backupPath + "'");
            if (result.HasError)
            {
                result.HasError = true;
                result.Message = "Error while backup!!";
                result.Key = "DatabaseError";
            }
            return result;
        }
        #endregion

        #region Assign Employee Leave Bulk
        public object GetAssignEmployeeLeave(int year, int officeId, int departmentId, int serviceTypeId, int levelId, int designationId)
        {
            var p = new SqlParameter[6];
            //p[0] = new SqlParameter("@datefrom", datefrom);
            //p[1] = new SqlParameter("@dateto", dateto);
            p[0] = new SqlParameter("@year", year);
            p[1] = new SqlParameter("@officeId", officeId);
            p[2] = new SqlParameter("@departmentId", departmentId);
            p[3] = new SqlParameter("@serviceTypeId", serviceTypeId);
            p[4] = new SqlParameter("@levelId", levelId);
            p[5] = new SqlParameter("@designationId", designationId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_AssignEmployeeLeave_Get", p);
            return result;
        }
        public object PostAssignEmployeeLeave(List<AssignEmployeeLeave> assignemployeeleave)
        {
            var _assignemployeeleave = assignemployeeleave.ConvertToJSON();
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@assignemployeeleave", _assignemployeeleave);
            p[1] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_AssignEmployeeLeave_Save", p);
            return result;
        }
        #endregion

        #region test
        public object testobj(DateTime dateFrom, DateTime dateTo, int employeeId)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@dateFrom", dateFrom);
            p[1] = new SqlParameter("@dateTo", dateTo);
            p[2] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_test_Get", p);
            return result;
        }
        #endregion

        #region Navigation
        public DbResponse GetNavigation()
        {
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_Navigation_Get");
            return result;
        }
        #endregion

        #region  Data Transfer
        public bool DataTranferAllow()
        {
            var q = @"SELECT CONVERT(BIT, CASE WHEN fy2.Id IS NULL THEN 0 ELSE 1 END) AS IsTransfer FROM [dbo].[fiscalyear] AS fy1 
		                LEFT JOIN [dbo].[fiscalyear] AS fy2 ON fy2.[Start] > fy1.[Start]
		                WHERE fy1.IsActive = 1";
            bool result = (bool)db.ExecuteScalar(CommandType.Text, q).Response;
            return result;
        }
        public object DataTransfer(int ActiveYear, int TransferYear)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@activeYear", ActiveYear);
            p[1] = new SqlParameter("@transferYear", TransferYear);
            p[2] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_DataTransfer", p);
            return result;
        }
        #endregion

        #region Duty Roster Setup
        public object GetEmployeeDutyRosterShifts(int OfficeId, string fromDate, string toDate, int departmentId, int serviceTypeId, int levelId, int designationId)
        {
            var _fromdate = DateHelper.GetDate(fromDate);
            var _toDate = DateHelper.GetDate(toDate);
            if (_fromdate == null || _toDate == null)
            {
                return new DbResponse() { HasError = true, Message = "From Date and To Date are required!" };
            }
            else if (_toDate.Value < _fromdate.Value)
            {
                return new DbResponse() { HasError = true, Message = "From Date cannot be greater then To Date! " };
            }
            else if ((_toDate.Value - _fromdate.Value).TotalDays > 32)
            {
                return new DbResponse() { HasError = true, Message = "Date range cannot be greater then 32 days!" };
            }

            var p = new SqlParameter[7];
            p[0] = new SqlParameter("officeId", OfficeId);
            p[1] = new SqlParameter("fromDate", _fromdate);
            p[2] = new SqlParameter("toDate", _toDate);
            p[3] = new SqlParameter("@departmentId", departmentId);
            p[4] = new SqlParameter("@serviceTypeId", serviceTypeId);
            p[5] = new SqlParameter("@levelId", levelId);
            p[6] = new SqlParameter("@designationId", designationId);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_LoadEmployeeDutyRoaster", p);
        }
        public object SaveDutyRoster(List<DutyRoster> model, DateTime startDate, DateTime endDate)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("data", model.ConvertToJSON());
            p[1] = new SqlParameter("startDate", startDate);
            p[2] = new SqlParameter("endDate", endDate);
            var result = db.ExecuteNonQuery(CommandType.StoredProcedure, "sp_dutyRoster_save", p);
            return result;
        }
        #endregion

        #region DarbandiService
        public object GetDarbandiService(int? id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "usp_DarbandiService_Get", p);
        }

        public object PostDarbandiService(DarbandiService m)
        {
            var result = new DbResponse();
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            if (db.ExecuteDataTable(CommandType.Text, "Select Id from DarbandiService where Id <> @id and Name = @name  and Status = 1", p).Rows.Count > 0)
            {
                result.HasError = true;
                result.Message = "Duplicate Service name.";
                result.Key = "Name";
                return result;
            }
            result = db.ExecuteScalar(CommandType.StoredProcedure, "usp_DarbandiService_Save", p);
            return result.HasError ? result : this.GetDarbandiService((int)result.Response);
        }

        public DbResponse DeleteDarbandiService(int id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@modifiedDate", DateTime.Now);
            p[2] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteNonQuery(CommandType.Text, "Update DarbandiService set Status = '2', ModifiedDate = @modifiedDate, ModifiedBy = @userId where id = @id;", p);
        }
        #endregion

        #region DarbandiGroup
        public object GetDarbandiGroupByDarbandiServiceId(int? id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "usp_DarbandiGroupByDarbandiServiceId", p);
            return result;
        }
        public object GetDarbandiGroup(int? id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            return db.ExecuteScalar(CommandType.StoredProcedure, "usp_DarbandiGroup_Get", p);
        }

        public object PostDarbandiGroup(DarbandiGroup m)
        {
            var result = new DbResponse();
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            if (db.ExecuteDataTable(CommandType.Text, "SELECT * FROM DarbandiGroup WHERE Id <> @id AND DarbandiServiceId = @darbandiserviceId AND Name = @name AND [Status] = 1", p).Rows.Count > 0)
            {
                result.HasError = true;
                result.Message = "Duplicate Group(समूह) in same Service(सेवा).";
                result.Key = "Name";
                return result;
            }

            result = db.ExecuteScalar(CommandType.StoredProcedure, "usp_DarbandiGroup_Save", p);
            return result.HasError ? result : this.GetDarbandiGroup((int)result.Response);
        }


        public DbResponse DeleteDarbandiGroup(int id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@modifiedDate", DateTime.Now);
            p[2] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteNonQuery(CommandType.Text, "Update DarbandiGroup set Status = '2', ModifiedDate = @modifiedDate, ModifiedBy = @userId where id = @id;", p);
        }
        #endregion

        #region Email Setting

        public object GetEmailSetting(int? id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmailSetting_Get", p);
            return result;
        }

        public object PostEmailSetting(EmailSetting model)
        {
            var p = model.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmailSetting_post", p);
            return result;
        }

        //public object DeleteEmailSetting(int id)
        //{
        //    var p = new SqlParameter[3];
        //    p[0] = new SqlParameter("@id", id);            
        //    var result = @"Update EmailSetting set Status = '2', ModifiedBy = @userId, ModifiedDate = @date where id = @id"; 
        //    var r = db.ExecuteNonQuery(CommandType.Text, result, p);
        //    return r;

        //}

        public List<SendEmail> GetInfoForEmail(int? LAId, int? FEId, int? FAId, int? VAId)
        {
            var p = new SqlParameter[4];
            p[0] = new SqlParameter("@laId", LAId ?? 0);
            p[1] = new SqlParameter("@vaId", VAId ?? 0);
            p[2] = new SqlParameter("@feId", FEId ?? 0);
            p[3] = new SqlParameter("@faId", FAId ?? 0);
            var q = @"Select Top(1) e.Email, e.[Name] as EmployeeName, cast(e.MobileNo as varchar(50)) as MobileNo,
                            cast(e1.MobileNo as varchar(50)) as NotificationToMobileNo,e1.Email as NotificationToEmail, n.NotificationStatus as NotificationStatus,
                            n.ForRecommend as ForRecommend, n.ForApproved as ForApproved,la.DateFrom as LaDateFrom, la.DateTo as LaDateTo, 
                            va.DateFrom as VaDateFrom, va.DateTo as VaDateTo, fe.ForgotDate as FeForgotDate, fe.ForgotTime as FeForgotTime,
                            fa.FieldDate as FaFieldDate, fa.TimeFrom as FaTimeFrom, fa.TimeTo as FaTimeTo, IsNulL(lt.Name,'') as LeaveTypeName,
	                        ISNULL(vt.Name, '') as VisitTypeName
                         From dbo.Employee e 
                         left Join LeaveApplication la on la.EmployeeId = e.Id
                         left Join VisitApplication va on va.EmployeeId = e.Id
                         left Join ForgetEntryApplication fe on fe.EmployeeId = e.Id
                         left join FieldApplication fa on fa.EmployeeId = e.Id
                         left join dbo.Notification n on (n.LAId = @laId or n.VAId =  @vaId  or n.FEId = @feId or n.FAId = @faId)
                         left join  dbo.Employee e1 on e1.Id = n.NotificationTo        
                         left join dbo.LeaveType lt on lt.Id = la.LeaveTypeId and @laId !=0
	                     left join dbo.VisitType vt on vt.Id = va.VisitTypeId and @vaId != 0
                         Where la.Id = @laId or va.Id =  @vaId  or fe.Id = @feId or fa.Id = @faId 
                            Order by n.Id Desc";
            var result = db.ExecuteDataTable(CommandType.Text, q, p).TransformToList<SendEmail>().ToList();
            return result;
        }

      
        public EmailSetting GetInfoForEmail()
        {
            var q = @"Select *  From dbo.EmailSetting Where Status = 1";
            var result = db.ExecuteDataTable(CommandType.Text, q).TransformToObject<EmailSetting>();
            return result;
        }

        public object PostSendEmailMultiple(List<SendEmailMultiple> model)
        {            
            var data = model.ConvertToJSON();
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@data", data);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_SendEmailMultiple_Save", p);
            return result;
        }

        public SendEmailMultiple GetScheduleEmailSMSRecord()
        {
            var result = db.ExecuteDataTable(CommandType.StoredProcedure, "sp_SendEmailMultiple_Get").TransformToObject<SendEmailMultiple>();
            return result;
        }

        public void UpdateScheduleEmailSMS(int id, int status)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@Id", id);
            p[1] = new SqlParameter("@Status", status);
            db.ExecuteNonQuery(CommandType.StoredProcedure, "sp_SendEmailMultiple_Update", p);
        }
        #endregion

        public object GetGlobalSetting()
        {
            return db.ExecuteScalar(CommandType.Text, "Select * from GlobalSetting");
        }

        #region Training Category

        public object GetTrainingCategory(int? id = null)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@Id", id);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_TrainingCategory_Get", p);
            return result;
        }

        public object PostTrainingCategory(TrainingCategory m)
        {
            var result = new DbResponse();
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            if (db.ExecuteDataTable(CommandType.Text, "Select * from TrainingCategory Where Id <> @id and Name = @name and Status='1'", p).Rows.Count > 0)
            {
                result.HasError = true;
                result.Message = "Dublicate Training Category name.";
                result.Key = "Name";
                return result;
            }
            result = db.ExecuteScalar(System.Data.CommandType.StoredProcedure, "sp_TrainingCategory_Save", p);

            return result.HasError ? result : this.GetTrainingCategory((int)result.Response);
        }

        public object DeleteTrainingCategory(int id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@Id", id);
            p[1] = new SqlParameter("@modifiedDate", DateTime.Now);
            p[2] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteNonQuery(CommandType.Text, "Update TrainingCategory set Status = '2',ModifiedDate = @modifiedDate , ModifiedBy =@userId   where id = @id;", p);
        }
        #endregion

        #region Training
        public object GetTraining(int? id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@id", id);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_Training_Get", p);
            return result;
        }

        public object PostTraining(Training model, DateTime? start, DateTime? end)
        {
            var result = new DbResponse();
            var p = model.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));
            p.Add(new SqlParameter("@dateFrom", start));
            p.Add(new SqlParameter("@dateTo", end)); ;            
            result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_Training_Save", p);

            return result.HasError ? result : this.GetTraining((int)result.Response);
        }

        public object DeleteTraining(int id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@Id", id);
            p[1] = new SqlParameter("@modifiedDate", DateTime.Now);
            p[2] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteNonQuery(CommandType.Text, "Update Training set Status = '2',ModifiedDate = @modifiedDate , ModifiedBy =@userId   where id = @id;", p);
        }
        #endregion

        #region Training Details
        public object GetTrainingDetails(int? id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@Id", id);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_TrainingDetails_Get", p);
            return result;
        }

        public object PostTrainingDetails(TrainingDetails m)
        {
            var result = new DbResponse();
            var p = m.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", sessiondata.CurrentUser.Id));            
            result = db.ExecuteScalar(System.Data.CommandType.StoredProcedure, "sp_TrainingDetail_Save", p);

            return result.HasError ? result : this.GetTrainingDetails((int)result.Response);
        }

        public object DeleteTrainingDetails(int id)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@Id", id);
            p[1] = new SqlParameter("@modifiedDate", DateTime.Now);
            p[2] = new SqlParameter("@userId", sessiondata.CurrentUser.Id);
            return db.ExecuteNonQuery(CommandType.Text, "Update TrainingDetails set Status = 2,ModifiedDate = @modifiedDate , ModifiedBy =@userId   where id = @id;", p);
        }
        #endregion

        #region EmployeeOfficeAddition
        public object GetEmployeeOfficeAddition(int employeeId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeOfficeAddition_Get", p);
            return result;
        }

        public object PostEmployeeOfficeAddition(EmployeeOfficeAddition m)
        {
            var p = new SqlParameter[12];
            p[0] = new SqlParameter("@Id", m.Id);
            p[1] = new SqlParameter("@DecisionDate", m.DecisionDate);
            p[2] = new SqlParameter("@ServiceDate", m.ServiceDate);
            p[3] = new SqlParameter("@OfficeId", m.OfficeId);
            p[4] = new SqlParameter("@DepartmentId", m.DepartmentId);
            p[5] = new SqlParameter("@LevelId", m.LevelId);
            p[6] = new SqlParameter("@DesignationId", m.DesignationId);
            p[7] = new SqlParameter("@ServiceTypeId", m.ServiceTypeId);
            p[8] = new SqlParameter("@DarbandiServiceId", m.DarbandiServiceId);
            p[9] = new SqlParameter("@DarbandiGroupId", m.DarbandiGroupId);
            p[10] = new SqlParameter("@UserId", sessiondata.CurrentUser.Id);
            p[11] = new SqlParameter("@EmployeeId", m.EmployeeId);

            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeOfficeAddition_Save", p);
            return result;
        }
        public object DeleteEmployeeOfficeAddition(int id)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@Id", id);
            return db.ExecuteNonQuery(CommandType.Text, "Delete from EmployeeOfficeAddition Where Id=@id;", p);
        }
        #endregion

        #region EmployeeType
        public object GetEmployeeType()
        {
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_EmployeeType_Get");
            return result;
        }

        public object GetBank()
        {
            return db.ExecuteScalar(CommandType.Text, "Select * from Bank where IsDeleted=0 for json path");
        }

        public object SaveBank(Bank bank)
        {
            var query = @"
                if @id>0
                    update dbo.Bank set Name=@Name, ModifiedDate=GETDATE(), ModifiedBy=@userId where Id=@id
                else
                    insert into dbo.Bank(Name, CreatedDate, CreatedBy) values (@Name, getdate(), @userId)
            ";
            var p = bank.PrepareSQLParameters();
            var res=db.ExecuteNonQuery(CommandType.Text, query, p);
            return res;
        }

        public object DeleteBank(int id, int userId)
        {
            var query = @"
                update dbo.Bank set IsDeleted=1, ModifiedDate=GETDATE(), ModifiedBy=@userId where Id=@id
            ";

            var p = new SqlParameter[]
            {
                new SqlParameter("@id",id),
                new SqlParameter("@userId",userId)
            };
            var res = db.ExecuteNonQuery(CommandType.Text, query, p);
            return res;
        }

        public object GetUserInfo()
        {
            var p = new SqlParameter[]
            {
                new SqlParameter("@userId",sessiondata.CurrentUser.Id)
            };
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_UserInfo_get", p);
            return result;
        }
        #endregion
    }
}
