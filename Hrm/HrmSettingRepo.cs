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
    public class HrmSettingRepo : HrmBase
    {
        private readonly SessionData _sessionData;
        public HrmSettingRepo(HrmDatabase db, SessionData sessionData) : base(db)
        {
            _sessionData = sessionData;
        }
        #region General Setting
        public object GetGlobalSetting()
        {
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_GlobalSetting_Get");
            return result;
        }
        public object PostGlobalSetting(GlobalSettings model)
        {
            var p = model.PrepareSQLParameters();
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_GlobalSetting_Save", p);
            return result;
        }

        public object GetGlobalSettings() 
        {
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_GlobalSetting_Get");
            return result.Response;
        }

        #endregion

        #region Organization Structure
        public object GetOrganizationStructure()
        {
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "usp_OrganizationStructure_Get");
            return result;
        }
        public object PostOrganizationStructure(OrganizationStructure model)
        {
            var p = model.PrepareSQLParameters();
            p.Add(new SqlParameter("@userId", _sessionData.CurrentUser.Id));
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "usp_OrganizationStructure_Save", p);
            return result;
        }
        public object DeleteOrganizationStructure(int id)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@id", id);
            p[1] = new SqlParameter("@userId", _sessionData.CurrentUser.Id);
            var result = db.ExecuteNonQuery(CommandType.Text, "Update [dbo].[OrganizationStructure] SET Status = 2, ModifiedBy = @userId, ModifiedDate = GetDate() WHERE id = @id;", p);
            return result;
        }

        public object GetEmployeeOfficeForOrganizationStructureTable()
        {
            var result = db.ExecuteScalar(CommandType.Text, "SELECT(\r\n\r\nSELECT \r\n    CONCAT(\r\n        '[',\r\n        ISNULL(LevelId, 0), ',',\r\n        ISNULL(DesignationId, 0), ',',\r\n        ISNULL(DarbandiGroupId, 0), ',',\r\n        ISNULL(DarbandiServiceId, 0), ',',\r\n        ISNULL(ServiceTypeId, 0),\r\n        ']'\r\n    ) AS [key],\r\n    COUNT(*) AS [value]\r\nFROM EmployeeOffice\r\nGROUP BY LevelId, DesignationId, DarbandiGroupId, DarbandiServiceId, ServiceTypeId\r\n\r\nFOR JSON PATH, INCLUDE_NULL_VALUES) AS [Data]");
            return result;
        }
        #endregion
    }
}
