import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Facebook } from "lucide-react";

interface PermissionGroup {
  id: string;
  title: string;
  description: string;
  permissions: string[];
  enabled: boolean;
  disabled?: boolean;
  disabledReason?: string;
}

export default function SettingsPage() {
  const [permissionGroups, setPermissionGroups] = useState<PermissionGroup[]>([
    {
      id: "marketing",
      title: "Marketing & Advertising",
      description: "Access to Ads Manager, manage campaigns, read insights",
      permissions: ["ads_read", "ads_management", "read_insights"],
      enabled: true,
    },
    {
      id: "commerce",
      title: "Commerce & Catalog",
      description: "Temporarily disabled — future catalog/order access",
      permissions: ["commerce_account_read_orders", "commerce_account_read_reports", "commerce_account_read_settings", "catalog_management"],
      enabled: false,
      disabled: true,
      disabledReason: "(Soon)",
    },
  ]);

  const selectedPermissions = useMemo(
    () => permissionGroups
      .filter(group => group.enabled)
      .flatMap(group => group.permissions),
    [permissionGroups]
  );

  const togglePermissionGroup = (groupId: string) => {
    setPermissionGroups(prev =>
      prev.map(group => {
        if (group.id === groupId && !group.disabled) {
          return { ...group, enabled: !group.enabled };
        }
        return group;
      })
    );
  };

  return (
    <div className="flex flex-col h-full">
        <div className="border-b border-border">
          <div className="px-6 py-4">
            <h1 className="text-display-lg text-foreground" data-testid="text-settings-title">
              Choose Permissions
            </h1>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="p-6 flex gap-6">
            <div className="w-[400px] flex-shrink-0">
              <Card data-testid="card-facebook-integration">
                <CardContent className="space-y-6 pt-6">
                  <div>
                    <h3 className="text-lg font-medium text-foreground mb-4" data-testid="text-permission-groups-title">
                      Choose Permissions
                    </h3>
                    
                    <div className="space-y-4">
                      {permissionGroups.map((group) => (
                        <div
                          key={group.id}
                          className="flex items-start space-x-3"
                          data-testid={`permission-group-${group.id}`}
                        >
                          <Switch
                            id={group.id}
                            checked={group.enabled}
                            onCheckedChange={() => togglePermissionGroup(group.id)}
                            disabled={group.disabled}
                            data-testid={`switch-${group.id}`}
                            className="mt-0.5"
                          />
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center gap-2">
                              <Label
                                htmlFor={group.id}
                                className={`text-sm font-medium ${group.disabled ? 'text-muted-foreground' : 'text-foreground'}`}
                                data-testid={`label-${group.id}`}
                              >
                                {group.title}
                              </Label>
                              {group.disabledReason && (
                                <Badge variant="secondary" className="text-xs" data-testid={`badge-disabled-${group.id}`}>
                                  {group.disabledReason}
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground" data-testid={`description-${group.id}`}>
                              {group.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-foreground mb-2" data-testid="text-selected-permissions-title">
                      Selected Permissions
                    </h3>
                    <div className="p-3 rounded bg-muted">
                      <p className="text-xs font-mono text-muted-foreground break-words" data-testid="text-selected-permissions">
                        {selectedPermissions.join(', ')}
                      </p>
                    </div>
                  </div>

                  <Button 
                    className="w-full" 
                    size="lg"
                    data-testid="button-connect-facebook"
                  >
                    <Facebook className="w-4 h-4 mr-2" />
                    Connect Facebook Account
                  </Button>
                </CardContent>
              </Card>
            </div>

            <div className="flex-1">
              <Card data-testid="card-facebook-data">
                <CardContent className="pt-6">
                  <h3 className="text-lg font-medium text-foreground mb-4" data-testid="text-facebook-data-title">
                    Check Facebook Data
                  </h3>
                  
                  {selectedPermissions.length > 0 ? (
                    <div className="space-y-4">
                      {permissionGroups
                        .filter(group => group.enabled)
                        .map((group) => (
                          <div key={group.id} className="space-y-2">
                            <p className="text-sm font-medium text-foreground">{group.title}</p>
                            <p className="text-xs text-muted-foreground">{group.description}</p>
                            <div className="flex flex-wrap gap-1.5">
                              {group.permissions.map((permission) => (
                                <code
                                  key={permission}
                                  className="text-xs px-2 py-1 rounded bg-muted text-muted-foreground font-mono"
                                  data-testid={`permission-display-${group.id}-${permission}`}
                                >
                                  {permission}
                                </code>
                              ))}
                            </div>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-sm text-muted-foreground" data-testid="text-no-data">
                        Connect your Facebook account to view advertising data
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
  );
}
