-- Optional sample data for quick local testing and demonstration
INSERT INTO expenses (title, amount, category, created_at)
VALUES
  ('Dialog Fibre Internet', 4500.00, 'Utilities', NOW() - INTERVAL '2 hours'),
  ('Lunch at Ministry of Crab', 3200.00, 'Food', NOW() - INTERVAL '1 day'),
  ('PickMe ride to campus', 850.00, 'Transport', NOW() - INTERVAL '2 days'),
  ('Movie tickets', 2400.00, 'Entertainment', NOW() - INTERVAL '3 days'),
  ('Pharmacy - vitamins', 1250.00, 'Healthcare', NOW() - INTERVAL '5 days'),
  ('Electricity bill', 3800.00, 'Utilities', NOW() - INTERVAL '6 days');
