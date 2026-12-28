# POST /LoadApplicationDefaults

> multiScan100 API | REST | OpenAPI V2.5.0 › General

Source: https://sickag.github.io/sick_lidar_developer_guide/multiScan100/api-rest-openapi/#rest-post-loadapplicationdefaults

Restores application defaults and restarts the device. This clears the saved field-evaluation configuration. The IP configuration is retained, but other settings, including the CoLa1 enable setting, can return to their defaults. This function requires the user level: Service.

This function requires at least user level: Authorized Client.

See [Choose the Reset Scope](https://sickag.github.io/sick_lidar_developer_guide/shared-features/factory-reset/#choose-the-reset-scope) for affected settings and reconnection guidance.

**Editable JSON template**

```json
{
  "header": {
    "nonce": "<nonce from authentication>",
    "opaque": "<opaque from authentication>",
    "realm": "SICK Sensor",
    "response": "<response from authentication>",
    "user": "AuthorizedClient"
  }
}
```

**Try the request**

Protected requests need challenge-response authentication, so `curl` alone cannot send them; use the [Python script on the REST Interface page](https://sickag.github.io/sick_lidar_developer_guide/configuration/rest-interface/#challenge-response-authentication).

**Request body**

**Required:** true

**Media type: `application/json`**

`header`

**Fields:** [PostBodyHeader](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/api-rest-openapi/#schema-postbodyheader)

**Responses**

**Status `200`**

**Media type: `application/json`**

`header`

**Fields:** [ResponseHeader](https://sickag.github.io/sick_lidar_developer_guide/multiScan100/api-rest-openapi/#schema-responseheader)
