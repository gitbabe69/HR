using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Hrm
{
    public  class AuditLogger: HrmBase
    {
        public AuditLogger(HrmDatabase db): base(db) { 

        }

        public void Change(string tableName, string recordId, string columnName,
                    string oldValue, string newValue, string action, string changedBy)
        {
            string insertAuditSql = @"
            INSERT INTO AuditTrail (TableName, RecordId, Action, ColumnName, OldValue, NewValue, ChangedBy)
            VALUES (@TableName, @RecordId, @Action, @ColumnName, @OldValue, @NewValue, @ChangedBy)";
            var parameters = new List<SqlParameter>
            {
                new SqlParameter("@TableName", SqlDbType.NVarChar) { Value = tableName },
                new SqlParameter("@RecordId", SqlDbType.NVarChar) { Value = recordId },
                new SqlParameter("@Action", SqlDbType.NVarChar) { Value = action },
                new SqlParameter("@ColumnName", SqlDbType.NVarChar) { Value = columnName },
                new SqlParameter("@OldValue", SqlDbType.NVarChar) { Value = (object?)oldValue ?? DBNull.Value },
                new SqlParameter("@NewValue", SqlDbType.NVarChar) { Value = (object?)newValue ?? DBNull.Value },
                new SqlParameter("@ChangedBy", SqlDbType.NVarChar) { Value = changedBy }
            };

            db.ExecuteNonQuery(CommandType.Text, insertAuditSql, parameters);
        }
    }
}
