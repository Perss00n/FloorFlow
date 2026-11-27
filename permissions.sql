CREATE ROLE floorflow_app LOGIN PASSWORD 'floorflow_app_dev';
CREATE ROLE floorflow_ai LOGIN PASSWORD 'floorflow_ai_dev';

GRANT CONNECT ON DATABASE floorflow TO floorflow_app, floorflow_ai;

GRANT USAGE ON SCHEMA public TO floorflow_app, floorflow_ai;

GRANT SELECT ON customers, orders, order_items, articles
TO floorflow_app, floorflow_ai;

ALTER ROLE floorflow_ai SET statement_timeout = '5s';