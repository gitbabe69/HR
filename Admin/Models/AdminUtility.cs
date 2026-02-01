using Helper;
using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using System.Text;

namespace Admin.Models
{
    public class AdminUtility : AdminBase
    {
        public AdminUtility(AdminDatabase db) : base(db)
        {

        }

        public DbResponse SetModuleAdmin(int moduleId, int employeeId)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@moduleId", moduleId);
            p[1] = new SqlParameter("@employeeId", employeeId);
            return db.ExecuteNonQuery(System.Data.CommandType.StoredProcedure, "sp_ModuleAdmin_Save", p);
        }
    }
}
